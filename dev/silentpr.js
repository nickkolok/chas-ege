#!/usr/bin/env node
'use strict';

/**
 * silentpr к чужому PR одной командой (md/silentpr.md): ветка PR, имя silentpr, рабочая копия
 * и трейлер Pull-Request-URL в каждом коммите.
 *
 * Как пользоваться:
 *   1. Завести silentpr к PR 1280 (рабочая копия ../sp-1280, ветка sp-1280):
 *        node dev/silentpr.js 1280
 *      Скрипт печатает автора и ветку PR, имя silentpr и готовую команду push.
 *   2. Коммитить в ../sp-1280 как обычно: хук commit-msg этой рабочей копии сам ставит
 *      «Pull-Request-URL: https://github.com/nickkolok/chas-ege/pull/1280» первым трейлером
 *      (перед Co-Authored-By и др.), а коммит с трейлером другого PR отклоняет.
 *      git cherry-pick коммита из другого silentpr (общая правка нескольких PR) — тоже можно:
 *      его Pull-Request-URL хук заменяет на этот.
 *   3. Перед push — проверка трейлеров всех своих коммитов:
 *        node dev/silentpr.js 1280 --check
 *   4. Push — командой, которую напечатал п. 1 (скрипт сам ничего не пушит).
 *
 * Что делает п. 1:
 *  - скачивает голову PR (upstream/pr/N);
 *  - автор — поиском GitHub (как dev/review-batch.js), ветка — по хешу головы среди веток
 *    известных форков (KNOWN_FORKS в dev/review-lib.js, ключ --forks) и форка автора;
 *    без сети или если ветка не нашлась — ключи --author и --branch;
 *  - имя silentpr: silentpr/<автор в нижнем регистре>/<ветка>;
 *  - PR свой (автор — владелец форка из remote --remote / me / origin) — отказ: silentpr не нужен,
 *    правки — прямо в ветку PR;
 *  - если такой silentpr уже есть в своём форке и в нём есть непринятые коммиты, рабочая
 *    копия начинается с него (новые коммиты — поверх непринятых, push пройдёт без --force),
 *    иначе — с головы PR (md/silentpr.md: «silentpr строится от головы PR»); если в нём нет
 *    нынешней головы PR (автор с тех пор принял часть правок или слил devel) — предупреждение:
 *    сколько коммитов головы в нём нет и сливаются ли непринятые коммиты с ней;
 *  - рабочая копия — отдельный локальный клон (git clone: объекты — жёсткими ссылками, место
 *    почти не занимает) с веткой sp-N от начала; remote своего форка и основного репозитория —
 *    те же, что здесь. Настройки и хуки этого репозитория (.git/config, .git/hooks) не меняются;
 *    занятый каталог — ошибка, а если там уже копия этого PR — подсказка, где продолжать;
 *  - хуки commit-msg и prepare-commit-msg (для cherry-pick: трейлер другого PR заменяется
 *    этим) — в .git/hooks клона, и только там;
 *  - silentpr других ревьюеров к этому PR (та же ветка silentpr/… в других форках): принят ли,
 *    а если нет — непринятые коммиты и сливаются ли они с головой PR. Их ссылки есть и в копии,
 *    верное переносится оттуда через git cherry-pick, а не повторяется.
 *
 * Ключи:
 *   --dir DIR        каталог рабочей копии (по умолчанию ../sp-N рядом с корнем репозитория)
 *   --remote NAME    remote своего форка (по умолчанию me, если есть, иначе origin)
 *   --author A, --branch B   автор и ветка PR, если их не найти автоматически
 *   --forks a,b      ещё форки, где искать ветку PR
 *   --check          не заводить копию, а проверить коммиты ветки sp-N копии поверх головы PR:
 *                    у каждого ли трейлер Pull-Request-URL этого PR, и первый ли он
 *                    (с --dir — копия в DIR)
 *
 * Удалить рабочую копию — rm -rf ../sp-N: это отдельный клон, основной репозиторий о нём не знает.
 *
 * Код возврата: 0 — готово (или --check без замечаний), 1 — замечания --check,
 * 2 — не получилось (ключи, PR, ветка не найдена, каталог занят).
 */

const fs = require('fs');
const path = require('path');
const L = require('./review-lib.js');

const USAGE = 'Использование: node dev/silentpr.js N [--dir DIR] [--remote NAME] [--author A --branch B] [--forks a,b] [--check]';

/** Адрес PR: значение трейлера Pull-Request-URL */
function prUrl(n) {
	return 'https://github.com/' + L.UPSTREAM_REPO + '/pull/' + n;
}

/** Имя ветки silentpr: автор — в нижнем регистре, ветка — как есть (с «/» тоже) */
function silentprName(author, branch) {
	return 'silentpr/' + author.toLowerCase() + '/' + branch;
}

/**
 * Ветка PR по хешу головы: первая ветка не silentpr/… с этим хешем; если автор известен —
 * только в его форке (регистр ника не важен).
 * @param {string} head - хеш головы PR
 * @param {Map<string, Map<string, string>>} branchesByFork - форк → (ветка → хеш)
 * @param {string} [author] - автор PR, если известен
 * @returns {{author: string, branch: string}|null}
 */
function findPrBranch(head, branchesByFork, author) {
	for (const [fork, branches] of branchesByFork) {
		if (author && fork.toLowerCase() !== author.toLowerCase()) continue;
		for (const [branch, sha] of branches) {
			if (sha === head && !branch.startsWith('silentpr/')) return { author: author || fork, branch };
		}
	}
	return null;
}

/**
 * Текст хука commit-msg: ставит Pull-Request-URL этого PR первым трейлером, если его нет;
 * трейлер другого PR — отказ (сообщение скопировали из другого silentpr).
 */
function hookScript(n) {
	const url = prUrl(n);
	return [
		'#!/bin/sh',
		'# Хук dev/silentpr.js: silentpr к PR ' + n + ' — первым трейлером Pull-Request-URL',
		'url="' + url + '"',
		'have=$(git interpret-trailers --parse "$1" | sed -n "s/^Pull-Request-URL: *//p")',
		'if [ -n "$have" ]; then',
		'	[ "$have" = "$url" ] && exit 0',
		'	echo "silentpr к PR ' + n + ': в сообщении Pull-Request-URL другого PR — $have" >&2',
		'	exit 1',
		'fi',
		'git interpret-trailers --in-place --where start --trailer "Pull-Request-URL: $url" "$1"',
		'',
	].join('\n');
}

/**
 * Текст хука prepare-commit-msg — для cherry-pick: при нём git не вызывает commit-msg.
 * Перенос общей правки в несколько silentpr — штатный случай (md/silentpr.md: «меняется только
 * Pull-Request-URL»), поэтому трейлер другого PR здесь не отказ, а замена: все трейлеры
 * Pull-Request-URL убираются, этого PR — ставится первым. Убираются только трейлеры —
 * строки последнего абзаца сообщения (комментарии «#» не в счёт, заголовок — не трейлер);
 * такая же строка в теле сообщения остаётся. Обычный коммит (нет CHERRY_PICK_HEAD) хук
 * не трогает: им занимается commit-msg. Cherry-pick с конфликтом доводится git commit —
 * тогда CHERRY_PICK_HEAD ещё есть, хук срабатывает так же.
 */
function cherryPickHookScript(n) {
	const url = prUrl(n);
	return [
		'#!/bin/sh',
		'# Хук dev/silentpr.js: silentpr к PR ' + n + ' — Pull-Request-URL при cherry-pick',
		'[ -f "$(git rev-parse --git-dir)/CHERRY_PICK_HEAD" ] || exit 0',
		'url="' + url + '"',
		'other=$(git interpret-trailers --parse "$1" | sed -n "s/^Pull-Request-URL: *//p" | grep -vxF "$url")',
		'[ -n "$other" ] && echo "silentpr к PR ' + n + ': cherry-pick — Pull-Request-URL другого PR ($other) заменён на $url" >&2',
		'# Трейлеры — последний абзац без строк-комментариев; первый абзац (заголовок) трейлеров не содержит',
		'awk \'{ line[NR] = $0 }',
		'END {',
		'	for (last = NR; last > 0 && (line[last] ~ /^#/ || line[last] ~ /^[ \\t]*$/); last--) ;',
		'	for (first = last; first > 1 && line[first - 1] !~ /^[ \\t]*$/; first--) ;',
		'	for (i = 1; i <= NR; i++)',
		'		if (!(first > 1 && i >= first && i <= last && tolower(line[i]) ~ /^pull-request-url:/)) print line[i]',
		'}\' "$1" > "$1.silentpr" && mv "$1.silentpr" "$1"',
		'git interpret-trailers --in-place --where start --trailer "Pull-Request-URL: $url" "$1"',
		'',
	].join('\n');
}

/**
 * Хук в клон dir: файл в его .git/hooks, core.hooksPath — в его .git/config (на случай, если
 * глобально задан другой каталог хуков). Основной репозиторий и другие копии хук не видят.
 */
function installHook(dir, n) {
	const hooks = path.join(L.git(['rev-parse', '--absolute-git-dir'], dir), 'hooks');
	fs.mkdirSync(hooks, { recursive: true });
	fs.writeFileSync(path.join(hooks, 'commit-msg'), hookScript(n), { mode: 0o755 });
	fs.writeFileSync(path.join(hooks, 'prepare-commit-msg'), cherryPickHookScript(n), { mode: 0o755 });
	L.git(['config', 'core.hooksPath', hooks], dir);
	return hooks;
}

/** Первая строка хука commit-msg из hookScript(n): по ней узнаётся копия этого PR */
function hookMarker(n) {
	return hookScript(n).split('\n')[1];
}

/**
 * Рабочая копия silentpr к PR n в dir: отдельный клон с remote и хуком, ветка local — от start.
 * Ничего не меняет в репозитории root: ни .git/config, ни .git/hooks, ни веток.
 * @param {string} root - корень репозитория, откуда клонировать
 * @param {string} dir - каталог копии (не должен существовать)
 * @param {{local: string, start: string, n: number, refs: string[], remotes: {name: string, url: string}[]}} o
 *   refs — ссылки root, которые нужны в копии (голова PR, свой silentpr); start — одна из них или хеш
 * @returns {string} каталог хуков копии
 */
function createCopy(root, dir, o) {
	// Remote клона — не origin: refs нередко лежат под refs/remotes/origin/ (свой форк — origin),
	// а git remote remove удаляет и все ссылки remote
	const source = 'silentpr-source';
	L.git(['clone', '--quiet', '--no-checkout', '--no-tags', '--origin', source, root, dir], root);
	L.git(['fetch', '--quiet', '--no-tags', root].concat(o.refs.map((r) => '+' + r + ':' + r)), dir);
	L.git(['remote', 'remove', source], dir);
	for (const r of o.remotes) L.git(['remote', 'add', r.name, r.url], dir);
	// Свои user.name и user.email этого репозитория (если заданы только в его .git/config)
	for (const key of ['user.name', 'user.email']) {
		const v = L.gitOk(['config', '--local', '--get', key], root) ? L.git(['config', '--local', '--get', key], root) : '';
		if (v) L.git(['config', key, v], dir);
	}
	L.git(['checkout', '--quiet', '--no-track', '-B', o.local, o.start], dir);
	return installHook(dir, o.n);
}

/** Есть ли в dir рабочая копия silentpr к PR n (её хук commit-msg) */
function isCopyOf(dir, n) {
	try {
		const gitDir = L.git(['rev-parse', '--absolute-git-dir'], dir);
		return fs.readFileSync(path.join(gitDir, 'hooks', 'commit-msg'), 'utf8').split('\n')[1] === hookMarker(n);
	} catch (e) {
		return false;
	}
}

/**
 * Непринятые коммиты silentpr ref к PR с головой head — как колонка silentpr в dev/review-batch.js:
 * коммита нет в PR и под другим хешем (перенесённый в PR через cherry-pick — принят), коммиты баз
 * (devel, ветка документации) и слияния не считаются.
 * @param {string[]} bases - ссылки баз
 * @returns {string[]} «хеш заголовок», от старых к новым
 */
function pendingCommits(root, head, ref, bases) {
	return L.git(['log', '--reverse', '--format=%h %s', '--cherry-pick', '--right-only', '--no-merges',
		head + '...' + ref, '--not'].concat(bases), root).split('\n').filter(Boolean);
}

/**
 * Построен ли silentpr ref на нынешней голове PR head. Если головы в нём нет (PR ушёл вперёд:
 * автор принял часть правок, слил devel), новые коммиты лягут на старую основу,
 * а непринятые могут уже не слиться с PR.
 * @returns {null|{behind: number, conflict: string[]}} null — голова PR в ref есть;
 *   behind — сколько коммитов головы PR нет в ref; conflict — файлы конфликта слияния ref с головой
 *   ([] — сливается чисто)
 */
function staleBase(root, head, ref) {
	if (L.gitOk(['merge-base', '--is-ancestor', head, ref], root)) return null;
	const behind = Number(L.git(['rev-list', '--count', ref + '..' + head], root));
	return { behind, conflict: L.tryMerge(root, head, ref).conflict || [] };
}

/**
 * Форки, где есть ветка name, кроме своего (ник own; регистр не важен), — чужие silentpr к этому PR.
 * @param {Map<string, Map<string, string>>} branchesByFork - форк → (ветка → хеш)
 * @returns {string[]}
 */
function forksWithBranch(branchesByFork, name, own) {
	return [...branchesByFork].filter(([fork, branches]) => branches.has(name) &&
		fork.toLowerCase() !== String(own || '').toLowerCase()).map(([fork]) => fork);
}

/**
 * Строки вывода о чужих silentpr: принят ли, а если нет — непринятые коммиты и слияние с головой PR.
 * @param {{fork: string, ref: string, pending: string[], stale: object|null}[]} others
 * @param {string} dir - рабочая копия: в ней есть ссылки ref, команда переноса — для неё
 * @returns {string[]} пусто — чужих silentpr нет
 */
function othersReport(others, dir) {
	if (!others.length) return [];
	const lines = ['silentpr других ревьюеров к этому PR:'];
	for (const s of others) {
		if (!s.pending.length) {
			lines.push('  ' + s.fork + ': принят');
			continue;
		}
		lines.push('  ' + s.fork + ': не принято коммитов — ' + s.pending.length + ', ' +
			(s.stale ? mergeNote(s.stale) : 'построен на нынешней голове PR') + ' (в копии — ' + s.ref + '):');
		s.pending.forEach((c) => lines.push('    ' + c));
	}
	if (others.some((s) => s.pending.length)) {
		lines.push('  Верное из них — в свой silentpr, не переписывая: git -C ' + dir + ' cherry-pick ХЕШ' +
			' (автор коммита сохранится, трейлер Pull-Request-URL — этого PR).');
	}
	return lines;
}

/** «сливается с головой PR чисто» или «конфликт с головой PR: файлы» — по staleBase */
function mergeNote(stale) {
	return stale.conflict.length ? 'конфликт с головой PR: ' + stale.conflict.join(', ') : 'с головой PR сливается чисто';
}

/**
 * Замечания к коммитам range (git rev-list): нет трейлера Pull-Request-URL этого PR или он не первый.
 * Слияния не проверяются: их в silentpr быть не должно, а их сообщения пишет git.
 * @returns {string[]} строки «хеш заголовок: что не так»
 */
function checkTrailers(root, range, n) {
	const url = prUrl(n);
	const commits = L.git(['rev-list', '--no-merges', '--reverse', range], root).split('\n').filter(Boolean);
	const problems = [];
	for (const c of commits) {
		const trailers = L.git(['log', '-1', '--format=%(trailers:only,unfold)', c], root).split('\n').filter(Boolean);
		const subject = L.git(['log', '-1', '--format=%h %s', c], root);
		const values = trailers.filter((t) => /^Pull-Request-URL:/i.test(t)).map((t) => t.replace(/^[^:]*:\s*/, ''));
		if (!values.length) problems.push(subject + ': нет Pull-Request-URL');
		else if (values.some((v) => v !== url)) problems.push(subject + ': Pull-Request-URL другого PR — ' + values.join(', '));
		else if (!/^Pull-Request-URL:/i.test(trailers[0])) problems.push(subject + ': Pull-Request-URL — не первый трейлер');
	}
	return problems;
}

function parseArgs(argv) {
	const o = { n: null, forks: [], check: false };
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i];
		const val = () => {
			if (i + 1 >= argv.length) throw new Error('Ключу ' + a + ' нужно значение.\n' + USAGE);
			return argv[++i];
		};
		if (a === '--dir') o.dir = val();
		else if (a === '--remote') o.remote = val();
		else if (a === '--author') o.author = val();
		else if (a === '--branch') o.branch = val();
		else if (a === '--forks') o.forks = val().split(',').filter(Boolean);
		else if (a === '--check') o.check = true;
		else if (/^\d+$/.test(a) && o.n === null) o.n = Number(a);
		else throw new Error('Непонятный ключ: ' + a + '\n' + USAGE);
	}
	if (o.n === null) throw new Error(USAGE);
	return o;
}

/** Свой ли PR: автор — владелец своего форка (ник из адреса remote), регистр не важен */
function isOwnPr(author, nick) {
	return Boolean(author && nick) && author.toLowerCase() === nick.toLowerCase();
}

/** Remote своего форка: --remote, иначе me, иначе origin; ник — из его адреса */
function ownRemote(root, wanted) {
	const remotes = L.git(['remote'], root).split('\n').filter(Boolean);
	const name = wanted || ['me', 'origin'].find((r) => remotes.includes(r));
	if (!name || !remotes.includes(name)) throw new Error('Нет remote своего форка' + (wanted ? ' ' + wanted : ' (me или origin)') + '. Ключ --remote.');
	const url = L.git(['remote', 'get-url', name], root);
	const m = /github\.com[:/]([^/]+)\/chas-ege/i.exec(url);
	return { name, url, nick: m ? m[1] : null };
}

async function main() {
	const o = parseArgs(process.argv.slice(2));
	const root = L.repoRoot();
	const U = L.upstreamRemote(root);
	const local = 'sp-' + o.n;

	L.git(['fetch', '--quiet', '--no-tags', U, '+refs/pull/' + o.n + '/head:refs/remotes/' + L.prRef(U, o.n),
		'+refs/heads/devel:refs/remotes/' + U + '/devel', '+refs/heads/' + L.DOC_BRANCH + ':refs/remotes/' + U + '/' + L.DOC_BRANCH], root);
	const head = L.git(['rev-parse', L.prRef(U, o.n)], root);
	const dir = path.resolve(o.dir || path.join(root, '..', local));

	if (o.check) {
		if (!isCopyOf(dir, o.n)) throw new Error('В ' + dir + ' нет рабочей копии silentpr к PR ' + o.n + ': сначала node dev/silentpr.js ' + o.n);
		// Голова PR могла уйти вперёд: свежая — из этого репозитория
		const prFull = 'refs/remotes/' + L.prRef(U, o.n);
		L.git(['fetch', '--quiet', '--no-tags', root, '+' + prFull + ':' + prFull], dir);
		const problems = checkTrailers(dir, head + '..' + local, o.n);
		const count = L.git(['rev-list', '--count', '--no-merges', head + '..' + local], dir);
		if (!problems.length) {
			console.log(local + ': коммитов поверх головы PR — ' + count + ', у всех первый трейлер Pull-Request-URL: ' + prUrl(o.n));
			return 0;
		}
		console.log(local + ': замечания к трейлерам (' + problems.length + ' из ' + count + '):');
		problems.forEach((p) => console.log('  ' + p));
		return 1;
	}

	if (isCopyOf(dir, o.n)) {
		throw new Error('Рабочая копия silentpr к PR ' + o.n + ' уже есть: ' + dir + ' — продолжайте там ' +
			'(проверка трейлеров — node dev/silentpr.js ' + o.n + (o.dir ? ' --dir ' + dir : '') + ' --check) или удалите её: rm -rf ' + dir);
	}
	if (fs.existsSync(dir)) throw new Error('Каталог занят: ' + dir + ' (ключ --dir)');

	// Автор и ветка PR
	let author = o.author;
	let branch = o.branch;
	if (!author) {
		const info = L.githubInfo([o.n])[o.n];
		if (info && info.author) author = info.author;
		if (info && info.branch) branch = branch || info.branch;
	}
	// Ветки форков: по ним ищется ветка PR (если не нашлась поиском) и чужие silentpr к нему
	const forks = [...new Set(L.KNOWN_FORKS.concat(o.forks, author ? [author] : []).map((f) => f.toLowerCase()))];
	const branches = new Map(await L.pool(forks, 8, async (f) => [f, await L.forkBranches(f)]));
	if (!branch) {
		const found = findPrBranch(head, branches, author);
		if (found) ({ author, branch } = found);
	}
	if (!author || !branch) {
		throw new Error('Не нашлись автор и ветка PR ' + o.n + ' (голова ' + head.slice(0, 9) + ').\n' +
			'Они — в шапке страницы PR («wants to merge … from автор:ветка»); дальше — с ключами --author и --branch.');
	}
	const name = silentprName(author, branch);
	const me = ownRemote(root, o.remote);
	if (isOwnPr(author, me.nick)) {
		throw new Error('PR ' + o.n + ' — свой (автор ' + author + ', remote ' + me.name + '): silentpr не нужен, ' +
			'коммиты — прямо в ветку PR: git push ' + me.name + ' HEAD:' + branch);
	}

	// Свой форк: есть ли уже такой silentpr и что в нём не принято
	const bases = [U + '/devel', U + '/' + L.DOC_BRANCH];
	let start = head;
	let startNote = 'с головы PR ' + head.slice(0, 9);
	let stale = null;
	if (L.gitOk(['ls-remote', '--exit-code', '--heads', me.name, name], root)) {
		const ref = 'refs/remotes/' + me.name + '/' + name;
		L.git(['fetch', '--quiet', '--no-tags', me.name, '+refs/heads/' + name + ':' + ref], root);
		const pending = pendingCommits(root, head, ref, bases).length;
		if (pending > 0) {
			start = ref;
			startNote = 'с ' + me.name + '/' + name + ': в нём не принято коммитов — ' + pending + ', новые лягут поверх';
			stale = staleBase(root, head, ref);
		} else {
			startNote += ' (' + me.name + '/' + name + ' уже есть и принят целиком: push его перезапишет только вперёд)';
		}
	}

	console.log('PR #' + o.n + ': ' + author + ':' + branch);
	console.log('silentpr: ' + name);
	if (stale) {
		console.log('Внимание: ' + me.name + '/' + name + ' построен на старой голове PR — коммитов нынешней головы ' +
			head.slice(0, 9) + ', которых в нём нет, — ' + stale.behind + ' (автор принял часть правок или слил devel). ' +
			'Рабочая копия начнётся с него, новые коммиты лягут на старую основу; непринятые коммиты: ' + mergeNote(stale) + '.');
	}

	// Чужие silentpr к этому PR: что прислали другие и ещё не принято — чтобы не делать ту же правку
	// второй раз и не разойтись с ней (ссылки — те же, что у dev/review-batch.js)
	const others = [];
	for (const fork of forksWithBranch(branches, name, me.nick)) {
		const ref = 'refs/remotes/review-silentpr/' + fork.toLowerCase() + '/' + author.toLowerCase() + '/' + branch;
		if (!L.gitOk(['fetch', '--quiet', '--no-tags', 'https://github.com/' + fork + '/chas-ege', '+refs/heads/' + name + ':' + ref], root)) {
			console.log('silentpr ' + fork + ': не скачался, пропущен');
			continue;
		}
		const pending = pendingCommits(root, head, ref, bases);
		others.push({ fork, ref, pending, stale: pending.length ? staleBase(root, head, ref) : null });
	}

	const prFull = 'refs/remotes/' + L.prRef(U, o.n);
	const hooks = createCopy(root, dir, {
		local, n: o.n,
		start: start === head ? prFull : start,
		refs: (start === head ? [prFull] : [prFull, start]).concat(others.filter((s) => s.pending.length).map((s) => s.ref)),
		remotes: [{ name: me.name, url: me.url }].concat(U === me.name ? [] : [{ name: U, url: L.git(['remote', 'get-url', U], root) }]),
	});

	othersReport(others, dir).forEach((l) => console.log(l));
	console.log('Рабочая копия: ' + dir + ' (отдельный клон, ветка ' + local + ', ' + startNote + ')');
	console.log('Хуки commit-msg и prepare-commit-msg (cherry-pick): ' + hooks + ' — Pull-Request-URL: ' + prUrl(o.n) + ' первым трейлером');
	console.log('Проверка перед push: node dev/silentpr.js ' + o.n + (o.dir ? ' --dir ' + dir : '') + ' --check');
	console.log('Push: git -C ' + dir + ' push ' + me.name + ' ' + local + ':refs/heads/' + name);
	return 0;
}

if (require.main === module) {
	main().then((code) => process.exit(code), (e) => {
		console.error(e.message || e);
		process.exit(2);
	});
}

module.exports = { prUrl, silentprName, findPrBranch, hookScript, cherryPickHookScript, installHook, pendingCommits, staleBase, mergeNote,
	forksWithBranch, othersReport,
	checkTrailers, createCopy, isCopyOf, isOwnPr };
