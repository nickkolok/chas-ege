#!/usr/bin/env node
'use strict';

/**
 * Комментарии и ревью PR основного репозитория — из зеркала chas-ege-ellariya/chas-ege-comments
 * (fullJSON/<N>.json), по строке на запись, по времени. REST к nickkolok/chas-ege в песочнице закрыт,
 * зеркало его заменяет. Главное применение — замечания одного ревьюера по списку PR.
 *
 *   node dev/pr-comments.js 1589 2372                       # всё, кроме примеров chas-ege-taskbot
 *   node dev/pr-comments.js 1589 2372 --reviewer kira-dry-everywhere,chas-ege-yuliya
 *   node dev/pr-comments.js 3643 --since 2026-12-08 --full  # только новое, тексты целиком
 *
 * Ключи:
 *   --reviewer L1,L2  только эти авторы (без учёта регистра; ключ можно повторять)
 *   --since ВРЕМЯ     только записи не раньше (начало ISO: 2026-12-08 или 2026-12-08T12:00)
 *   --full            текст целиком, с новой строки; без ключа — первые 300 знаков в строку,
 *                     а у отзывов «ЗАМЕЧАНИЙ_НЕТ» — только раздел «Вне скоупа / follow-up», если он есть
 *   --with-bot        и примеры задач chas-ege-taskbot (по умолчанию пропускаются;
 *                     с --reviewer chas-ege-taskbot — тоже показываются)
 *   --mirror DIR      каталог fullJSON (по умолчанию ../chas-ege-comments/fullJSON рядом с репозиторием)
 *   --offline         не сверять зеркало с GitHub (см. ниже)
 *
 * Записи: обычные комментарии и замечания к строкам (`comments`, у замечания — @путь:строка,
 * строка — line, а если код с тех пор менялся, original_line) и ревью (`reviews`, время — submitted_at):
 * ревью с текстом — «[COMMENTED] текст», одобрение и «Request changes» без текста — одной пометкой,
 * пустое COMMENTED (обёртка замечаний к строкам) пропускается; ссылки на PR из других PR и задач
 * (`cross_references`, время — когда сослались, автор — кто) — «упомянут в PR #N «заголовок» (состояние,
 * автор)», со ссылкой на тот PR; --reviewer и --since отбирают и их.
 * Зеркало отстаёт от GitHub на часы, у разных PR по-разному: в stderr — по PR число записей, время
 * последней записи и сверка с поиском GitHub (gh api search/issues, один запрос на 30 PR): сколько
 * обычных комментариев в зеркале из скольких в PR и когда PR менялся на GitHub. Замечания к строкам
 * и ревью поиск не считает: если PR менялся позже последней записи зеркала, а комментарии все, —
 * свежие ревью могут быть только на странице PR. Без gh или при сбое поиска — строка об этом в stderr.
 * Нет файла — PR в зеркале нет: строка в stderr, код 1. Файл с incomplete: true (раздел не скачался,
 * в нём null) — что показано, печатается, но в stderr — какие разделы не скачались, и тоже код 1.
 * Комментариев в зеркале меньше, чем в PR, — тоже код 1.
 */

const fs = require('fs');
const path = require('path');
const L = require('./review-lib.js');

const BOT = 'chas-ege-taskbot';
const SHORT = 300;
const USAGE = 'node dev/pr-comments.js N [N …] [--reviewer L1,L2] [--since ВРЕМЯ] [--full] [--with-bot] [--mirror DIR] [--offline]';

function parseArgs(argv) {
	const o = { prs: [], reviewers: [], since: null, full: false, withBot: false, mirror: null, offline: false };
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i];
		const value = () => {
			if (argv[i + 1] === undefined || argv[i + 1].startsWith('--')) throw new Error('Ключ ' + a + ' требует значения.\n' + USAGE);
			return argv[++i];
		};
		if (a === '--reviewer') o.reviewers.push(...value().split(',').map((s) => s.trim()).filter(Boolean));
		else if (a === '--since') o.since = value();
		else if (a === '--full') o.full = true;
		else if (a === '--with-bot') o.withBot = true;
		else if (a === '--mirror') o.mirror = value();
		else if (a === '--offline') o.offline = true;
		else if (a === '-h' || a === '--help') o.help = true;
		else if (/^#?\d+$/.test(a)) o.prs.push(Number(a.replace('#', '')));
		else throw new Error('Не понимаю «' + a + '»: номер PR или ключ.\n' + USAGE);
	}
	if (!o.help && !o.prs.length) throw new Error('Нужен хотя бы один номер PR.\n' + USAGE);
	return o;
}

/**
 * Записи одного файла зеркала: комментарии, ревью и ссылки из других PR и задач, отобранные и по времени.
 * @param {{ comments: object[], reviews?: object[], cross_references?: object[] }} json  fullJSON/<N>.json
 * @param {{ reviewers?: string[], since?: string, withBot?: boolean }} o
 * @returns {{ at: string, who: string, where: string, state: string, body: string, url: string, ref?: boolean }[]}
 */
function entriesOf(json, o = {}) {
	const wanted = new Set((o.reviewers || []).map((s) => s.toLowerCase()));
	const out = [];
	for (const c of json.comments || []) {
		out.push({
			at: c.created_at || '', who: (c.user && c.user.login) || '?', state: '', body: c.body || '', url: c.html_url || '',
			where: c.path ? c.path + ':' + (c.line != null ? c.line : c.original_line) : '',
		});
	}
	// У старых файлов зеркала reviews нет
	for (const r of json.reviews || []) {
		if (!(r.body || '').trim() && r.state !== 'APPROVED' && r.state !== 'CHANGES_REQUESTED') continue;
		out.push({ at: r.submitted_at || '', who: (r.user && r.user.login) || '?', state: r.state || '', body: r.body || '', url: r.html_url || '', where: '' });
	}
	// Ссылки на этот PR из других PR и задач: связанные правки, продолжение, замена
	for (const x of json.cross_references || []) {
		out.push({
			at: x.created_at || '', who: x.actor || '?', state: '', where: '', url: x.source_url || '', ref: true,
			body: 'упомянут в ' + (x.source_is_pr ? 'PR' : 'задаче') + ' #' + x.source_number + ' «' + (x.source_title || '') + '» ('
				+ [x.source_state, x.source_user && 'автор ' + x.source_user].filter(Boolean).join(', ') + ')',
		});
	}
	return out
		.filter((e) => (wanted.size ? wanted.has(e.who.toLowerCase()) : o.withBot || e.who !== BOT))
		.filter((e) => !o.since || e.at >= o.since)
		.sort((a, b) => a.at.localeCompare(b.at));
}

/**
 * Чего нет в файле зеркала, помеченном incomplete: true (сбой при скачивании — раздел записан null,
 * например "reviews": null). Нет раздела вовсе (старые файлы без reviews) — это не неполнота.
 * @returns {string[]} разделы, которые не скачались; пусто — файл полный
 */
function missingParts(json) {
	if (json.incomplete !== true) return [];
	const parts = ['comments', 'reviews', 'cross_references'].filter((k) => json[k] === null);
	return parts.length ? parts : ['что именно — не отмечено'];
}

/**
 * Строка записи: «#N 2026-12-01T20:06 автор @путь:строка: текст».
 * Без full текст — в одну строку, первые 300 знаков, а у «ЗАМЕЧАНИЙ_НЕТ» — только раздел
 * «Вне скоупа / follow-up» (null, если его нет: такой отзыв нечего читать).
 * @returns {string|null}
 */
function formatEntry(n, e, o = {}) {
	let body = e.body.replace(/\r/g, '');
	if (!o.full && !e.ref && body.slice(0, 200).includes('ЗАМЕЧАНИЙ_НЕТ')) {
		const k = body.search(/Вне скоупа|follow-up/i);
		if (k < 0) return null;
		body = 'ЗАМЕЧАНИЙ_НЕТ … ' + body.slice(k);
	}
	if (e.state) body = '[' + e.state + ']' + (body.trim() ? ' ' + body : '');
	const head = '#' + n + ' ' + e.at.slice(0, 16) + ' ' + e.who + (e.where ? ' @' + e.where : '');
	if (o.full) return head + ' ' + e.url + '\n' + body.trim() + '\n';
	const flat = body.replace(/\s+/g, ' ').trim();
	return head + ': ' + (flat.length > SHORT ? flat.slice(0, SHORT) + ' …' : flat);
}

/**
 * Сверка файла зеркала с поиском GitHub. Поиск считает только обычные комментарии (без замечаний
 * к строкам и ревью), поэтому сравниваются они: в зеркале у них ссылка …#issuecomment-….
 * @param {object|null} json - fullJSON/<N>.json; null — PR в зеркале нет
 * @param {{comments: number, updatedAt: string}|undefined} found - PR из поиска (L.searchPullBodies);
 *   undefined — поиск его не нашёл
 * @returns {{stale: boolean, note: string}} stale — в зеркале не все комментарии PR
 */
function freshness(json, found) {
	if (!found || typeof found.comments !== 'number') return { stale: false, note: 'поиск GitHub этот PR не нашёл — свежесть не проверена' };
	const changed = 'PR менялся на GitHub ' + String(found.updatedAt || '?').slice(0, 16);
	if (!json) return { stale: found.comments > 0, note: 'в PR обычных комментариев ' + found.comments + '; ' + changed };
	const have = (json.comments || []).filter((c) => (c.html_url || '').includes('#issuecomment-')).length;
	if (have < found.comments) {
		return { stale: true, note: 'в зеркале обычных комментариев ' + have + ' из ' + found.comments + ' — не хватает '
			+ (found.comments - have) + ', свежие — на странице PR; ' + changed };
	}
	return { stale: false, note: 'обычные комментарии в зеркале все (' + found.comments + '); ' + changed
		+ ' — если позже последней записи, свежие ревью и замечания к строкам — на странице PR' };
}

function main() {
	let o;
	try {
		o = parseArgs(process.argv.slice(2));
	} catch (e) {
		console.error(e.message);
		process.exit(2);
	}
	if (o.help) {
		console.log(USAGE);
		return;
	}
	const dir = o.mirror || path.join(__dirname, '..', '..', 'chas-ege-comments', 'fullJSON');
	if (!fs.existsSync(dir)) {
		console.error('Нет зеркала ' + dir + ': клон chas-ege-ellariya/chas-ege-comments рядом с репозиторием или --mirror DIR.\n'
			+ 'Один PR без клона: curl -sSf https://raw.githubusercontent.com/chas-ege-ellariya/chas-ege-comments/main/fullJSON/<N>.json');
		process.exit(2);
	}
	// Сверка с GitHub — одним поиском на все PR (по 30 в запросе)
	const github = o.offline ? null : L.searchPullBodies(o.prs);
	if (!o.offline && !github) console.error('Сверка с GitHub пропущена: нет gh или поиск недоступен (--offline — не пробовать)');
	const check = (n, json) => {
		if (!github) return false;
		const r = freshness(json, github.get(n));
		console.error('#' + n + ': ' + r.note);
		return r.stale;
	};
	let missing = 0;
	let incomplete = 0;
	let stale = 0;
	for (const n of o.prs) {
		const f = path.join(dir, n + '.json');
		if (!fs.existsSync(f)) {
			console.error('#' + n + ': нет в зеркале');
			check(n, null);
			missing++;
			continue;
		}
		const json = JSON.parse(fs.readFileSync(f, 'utf8'));
		const lost = missingParts(json);
		if (lost.length) {
			console.error('#' + n + ': в зеркале неполные данные (incomplete) — не скачались: ' + lost.join(', ')
				+ '; недостающее — на странице PR или в следующем обновлении зеркала');
			incomplete++;
		}
		const all = entriesOf(json, { withBot: true });
		const shown = entriesOf(json, o).map((e) => formatEntry(n, e, o)).filter((line) => line !== null);
		shown.forEach((line) => console.log(line));
		console.error('#' + n + ': показано ' + shown.length + ' из ' + all.length + ', последняя запись в зеркале — '
			+ (all.length ? all[all.length - 1].at : 'нет'));
		if (check(n, json)) stale++;
	}
	process.exit(missing || incomplete || stale ? 1 : 0);
}

module.exports = { parseArgs, entriesOf, missingParts, formatEntry, freshness };

if (require.main === module) main();
