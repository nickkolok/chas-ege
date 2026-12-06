#!/usr/bin/env node
'use strict';

/**
 * Какие открытые PR трогают те же файлы, что моя ветка (или заданные пути),
 * и конфликтует ли моя ветка с ними. Запускать перед тем, как открыть PR,
 * и перед правкой файлов, которые часто правят другие (main.js, fipi.js, тесты).
 *
 * Как пользоваться (в корне репозитория, нужен remote на основной репозиторий:
 * git remote add upstream https://github.com/nickkolok/chas-ege):
 *
 *   node dev/pr-overlap.js                         # текущая ветка против открытых PR
 *   node dev/pr-overlap.js --branch my-branch      # другая ветка
 *   node dev/pr-overlap.js --path zdn/physoge2026  # кто трогает папку (ветка не нужна)
 *   node dev/pr-overlap.js --prs 3563,3660         # только эти PR
 *
 * Около минуты на ~480 открытых PR (ноябрь 2026): база и файлы каждого PR, merge-tree — только с общими.
 *
 * Отчёт — Markdown в stdout, ход работы — в stderr. Код возврата: 0 — новых конфликтов нет,
 * 1 — моя ветка даёт новый конфликт хотя бы с одним PR, 2 — ошибка запуска.
 *
 * Что делает:
 *  - скачивает devel, ветку документации и головы всех PR (как review-batch.js);
 *  - список открытых PR — поиском GitHub (gh api search/issues: работает и без REST
 *    к основному репозиторию); без gh — нужен --prs;
 *  - базу каждого PR (devel или ветка документации) определяет по содержимому (prBase из review-lib.js),
 *    файлы PR — git diff <база>...<PR>;
 *  - общие файлы: файлы PR, которые меняет и моя ветка (от своей базы), а с --path — файлы PR
 *    под этими путями;
 *  - для PR с общими файлами — git merge-tree моей ветки с PR. Конфликт «новый», если PR
 *    сливается с базой моей ветки без конфликта, и «был и без ветки», если и с базой конфликтует.
 *
 * Ключи:
 *   --branch REF   моя ветка (по умолчанию HEAD)
 *   --base NAME    база моей ветки: devel или md-qwen-repo-structure (по умолчанию — та,
 *                  от которой у ветки меньше своих коммитов)
 *   --path P       вместо файлов ветки — пути (префиксы); можно несколько раз
 *   --prs N,N      проверить только эти PR (и не спрашивать GitHub)
 *   --all          в отчёте и PR без общих файлов, но с конфликтом или с несработавшим слиянием
 *                  (слить ветку со всеми PR — дольше)
 *   --no-fetch     не скачивать (головы PR уже свежие)
 */

const L = require('./review-lib.js');

function parseArgs(argv) {
	const opt = { branch: 'HEAD', base: null, paths: [], prs: null, all: false, fetch: true };
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i];
		const val = () => {
			if (i + 1 >= argv.length) throw new Error('Нет значения у ' + a);
			return argv[++i];
		};
		if (a === '--branch') opt.branch = val();
		else if (a === '--base') opt.base = val();
		else if (a === '--path') opt.paths.push(val().replace(/\/+$/, ''));
		else if (a === '--prs') opt.prs = val().split(/[,\s]+/).filter(Boolean).map(Number);
		else if (a === '--all') opt.all = true;
		else if (a === '--no-fetch') opt.fetch = false;
		else if (a === '-h' || a === '--help') {
			console.log(require('fs').readFileSync(__filename, 'utf8').split('*/')[0]);
			process.exit(0);
		} else throw new Error('Непонятный ключ: ' + a);
	}
	if (opt.prs && opt.prs.some((n) => !Number.isInteger(n) || n <= 0)) throw new Error('--prs: номера через запятую');
	return opt;
}

function files(root, range) {
	return L.git(['diff', '--name-only', range], root).split('\n').filter(Boolean);
}

/**
 * Конфликт при слиянии a и b (без рабочей копии): null — конфликта нет, иначе {files, failed}.
 * Служебные копии, которые merge-tree называет при конфликте переименования («файл~ветка»),
 * в files не попадают — у обеих сторон сравнения, иначе «ветка добавляет» показала бы
 * и копии, которых в конфликте с базой нет. failed — сбой самого merge-tree (несвязанные
 * истории и т. п.): такой PR не роняет отчёт, а получает «слияние не проверено»
 */
function conflictFiles(root, a, b) {
	const r = L.tryMerge(root, a, b);
	if (!r.conflict) return null;
	if (r.failed) return { files: [], failed: r.failed };
	const files = r.conflict.filter((f) => !/~[^/]*$/.test(f));
	return { files: files.length ? files : r.conflict, failed: null };
}

function main() {
	const opt = parseArgs(process.argv.slice(2));
	const root = L.repoRoot();
	const U = L.upstreamRemote(root);
	if (opt.fetch) {
		console.error('Скачиваю devel, ветку документации и головы PR…');
		L.fetchAll(root, U);
	}
	const branch = L.git(['rev-parse', '--verify', opt.branch + '^{commit}'], root);
	const bases = ['devel', L.DOC_BRANCH];
	let base = opt.base;
	if (!base) {
		const own = (b) => Number(L.git(['rev-list', '--count', U + '/' + b + '..' + branch], root));
		base = own(L.DOC_BRANCH) < own('devel') ? L.DOC_BRANCH : 'devel';
	}
	if (!bases.includes(base)) throw new Error('--base: devel или ' + L.DOC_BRANCH);
	const baseRef = U + '/' + base;
	if (!opt.paths.length && !L.gitOk(['merge-base', baseRef, branch], root)) {
		throw new Error('У ветки ' + opt.branch + ' нет общего предка с ' + base +
			' (несвязанная история или неполный клон): её файлы от базы не посчитать. Задайте --path');
	}
	const mine = opt.paths.length ? [] : files(root, baseRef + '...' + branch);
	const branchIsBase = L.gitOk(['merge-base', '--is-ancestor', branch, baseRef], root);
	if (!opt.paths.length && !mine.length) {
		console.error('Ветка не отличается от ' + base + ': нечего сравнивать (или задайте --path).');
	}

	// Автор и заголовок — из поиска GitHub и при --prs, если gh есть
	const found = L.searchOpenPulls();
	const titles = found ? found.open : new Map();
	let prs = opt.prs;
	if (!prs) {
		if (!found) throw new Error('Не удалось получить открытые PR через gh; задайте --prs');
		if (!found.complete) console.error('Поиск GitHub отдал не все открытые PR: список неполный.');
		prs = [...found.open.keys()].sort((a, b) => a - b);
	}
	console.error('PR для проверки: ' + prs.length + '; база ветки: ' + base +
		(opt.paths.length ? '; пути: ' + opt.paths.join(', ') : '; файлов в ветке: ' + mine.length));

	const mineSet = new Set(mine);
	const under = (f) => opt.paths.some((p) => f === p || f.startsWith(p + '/'));
	const rows = [];
	let newConflicts = 0;
	let unchecked = 0;
	for (const n of prs) {
		const head = L.prRef(U, n);
		if (!L.gitOk(['rev-parse', '-q', '--verify', head + '^{commit}'], root)) {
			rows.push({ n, common: [], status: 'нет головы PR (скачайте без --no-fetch)' });
			continue;
		}
		// Без общего предка с devel и с веткой документации (несвязанная история, неполный клон)
		// у PR нет «своих» файлов: git diff база...голова падает с «no merge base» и ронял
		// весь отчёт. Такой PR — в таблицу всегда (и без --all): что он трогает, неизвестно
		if (![U + '/devel', U + '/' + L.DOC_BRANCH].some((b) => L.gitOk(['merge-base', b, head], root))) {
			rows.push({ n, common: [], status: 'слияние не проверено: нет общего предка с devel и с ' + L.DOC_BRANCH +
				' — файлы PR неизвестны' });
			unchecked++;
			continue;
		}
		const prBase = L.prBase(root, U, n, null);
		const prFiles = files(root, U + '/' + prBase + '...' + head);
		const common = prFiles.filter((f) => (opt.paths.length ? under(f) : mineSet.has(f)));
		if (!common.length && !opt.all) continue;
		let status = 'не проверялось: ветка не отличается от базы';
		if (!branchIsBase) {
			const withBranch = conflictFiles(root, branch, head);
			const withBase = conflictFiles(root, baseRef, head);
			const failed = (withBranch && withBranch.failed) || (withBase && withBase.failed);
			if (failed) status = 'слияние не проверено: ' + failed;
			else if (!withBranch && !withBase) status = 'чисто';
			else if (withBase) {
				const extra = (withBranch ? withBranch.files : []).filter((f) => !withBase.files.includes(f));
				status = 'конфликт был и без ветки (файлов: ' + withBase.files.length + ')' +
					(extra.length ? '; ветка добавляет: ' + extra.join(', ') : '');
				if (extra.length) newConflicts++;
			} else {
				status = '**новый конфликт**: ' + withBranch.files.join(', ');
				newConflicts++;
			}
		}
		if (/^слияние не проверено/.test(status)) unchecked++;
		// С --all — и PR без общих файлов, но с конфликтом или с несработавшим слиянием:
		// иначе такой PR молча пропадает, а отчёт пишет «Таких PR нет»
		if (!common.length && !/конфликт|не проверено/.test(status)) continue;
		rows.push({ n, base: prBase, common, status });
	}

	const t = (s) => String(s).replace(/\|/g, '\\|');
	console.log('# Открытые PR, которые трогают ' + (opt.paths.length ? opt.paths.map((p) => '`' + p + '`').join(', ')
		: 'файлы ветки `' + opt.branch + '`') + '\n');
	console.log('База ветки — `' + base + '`' + (opt.paths.length ? '' : ', файлов в ветке: ' + mine.length) + '.\n');
	if (!rows.length) {
		console.log('Таких PR нет.');
	} else {
		console.log('| PR | Автор | База PR | Общие файлы | Слияние с веткой |');
		console.log('|---|---|---|---|---|');
		for (const r of rows) {
			const info = titles.get(r.n) || {};
			const common = r.common.length > 3 ? r.common.slice(0, 3).join(', ') + ' и ещё ' + (r.common.length - 3) : r.common.join(', ');
			console.log('| ' + r.n + (info.title ? ' ' + t(info.title) : '') + ' | ' + t(info.author || '') + ' | ' +
				(r.base || '') + ' | ' + t(common || '—') + ' | ' + t(r.status) + ' |');
		}
	}
	console.log('\nНовых конфликтов: ' + newConflicts + '.' +
		(unchecked ? ' Слияние не проверено: ' + unchecked + ' (см. таблицу).' : ''));
	process.exitCode = newConflicts ? 1 : 0;
}

try {
	main();
} catch (e) {
	console.error(String(e.message || e));
	process.exitCode = 2;
}
