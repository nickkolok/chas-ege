#!/usr/bin/env node
'use strict';

/**
 * Шаблоны набора по категориям и открытые PR, которые их добавляют или меняют; новые шаблоны,
 * которые уже есть в devel или лежат сразу в нескольких PR (дубли — md/review_batch.md, «Карта пачки»).
 *
 * Как пользоваться (в корне репозитория; нужен remote на основной репозиторий и gh для поиска):
 *   node dev/template-stats.js matege2024b                 # все открытые PR (поиском GitHub)
 *   node dev/template-stats.js matege2024b --prs 1890,3577 # только эти PR (gh не нужен)
 *   node dev/template-stats.js matege2024b --no-fetch      # не скачивать devel и головы PR заново
 *
 * Отчёт — Markdown в stdout, ход работы — в stderr. Код возврата: 0 — дублей нет, 1 — есть новый
 * шаблон, который уже в devel, в нескольких PR, или PR, все новые шаблоны которого уже в devel;
 * 2 — ошибка запуска.
 *
 * Что делает:
 *  - шаблоны категории — файлы .js в zdn/<набор>/<номер>/ у upstream/devel (и симлинки), кроме
 *    main.js и fipi.js;
 *  - файлы PR — git diff <devel>...<голова PR> по zdn/<набор>/ (A — новый, M и R — изменён):
 *    REST к репозиторию не нужен, головы PR — refs/pull/N/head;
 *  - новый в PR шаблон, который в devel уже есть другим файлом (его влил другой PR), — дубль;
 *    тот же файл, что в devel (PR со старой базой несёт его общим коммитом), не считается новым;
 *  - новый шаблон, которого нет в devel и который добавляют два PR и больше, — «в нескольких PR»:
 *    одинаковые файлы — обычно общий коммит серии, разные — скорее одна задача, сделанная дважды;
 *  - PR, все новые шаблоны которого уже в devel тем же файлом, — его, скорее всего, влил другой PR.
 */

const L = require('./review-lib.js');

const SERVICE_FILES = new Set(['main.js', 'fipi.js']);

function parseArgs(argv) {
	const o = { set: null, prs: null, fetch: true };
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i];
		if (a === '--prs') o.prs = String(argv[++i] || '').split(',').map(Number).filter(Boolean);
		else if (a === '--no-fetch') o.fetch = false;
		else if (a === '-h' || a === '--help') o.help = true;
		else if (!a.startsWith('-') && !o.set) o.set = a;
		else throw new Error('Непонятный аргумент ' + a);
	}
	return o;
}

function main() {
	const o = parseArgs(process.argv.slice(2));
	if (o.help || !o.set) {
		console.log(require('fs').readFileSync(__filename, 'utf8').split('*/')[0].replace(/^[\s\S]*?\/\*\*/, ''));
		process.exit(o.help ? 0 : 2);
	}
	const root = L.repoRoot();
	const U = L.upstreamRemote(root);
	const devel = U + '/devel';
	const prefix = 'zdn/' + o.set + '/';
	if (o.fetch) {
		console.error('fetch ' + U + ' …');
		L.fetchAll(root, U);
	}
	if (!L.gitOk(['cat-file', '-e', devel + ':' + prefix.slice(0, -1)], root)) {
		throw new Error('В ' + devel + ' нет каталога ' + prefix.slice(0, -1));
	}

	// 1. Шаблоны devel по категориям
	const categories = new Map();
	const category = (name) => {
		if (!categories.has(name)) categories.set(name, { name, templates: 0, modify: new Set(), add: new Set() });
		return categories.get(name);
	};
	const develFiles = new Map(); // путь → хеш блоба
	for (const line of L.git(['ls-tree', '-r', devel, '--', prefix], root).split('\n').filter(Boolean)) {
		const [meta, path] = line.split('\t');
		const [, , hash] = meta.split(' ');
		develFiles.set(path, hash);
		const m = /^([^/]+)\/([^/]+\.js)$/.exec(path.slice(prefix.length));
		if (!m || !/^\d+$/.test(m[1])) continue;
		const c = category(m[1]);
		if (!SERVICE_FILES.has(m[2])) c.templates++;
	}

	// 2. Открытые PR
	let prs = o.prs;
	if (!prs) {
		const found = L.searchOpenPulls();
		if (!found) throw new Error('Поиск GitHub недоступен (нужен gh): задайте --prs');
		prs = [...found.open.keys()].sort((a, b) => a - b);
		if (!found.complete) console.error('Выдача поиска неполная: часть открытых PR могла не попасть в отчёт.');
	}
	console.error('PR: ' + prs.length + ' …');

	// 3. Файлы набора в каждом PR
	const blobOf = (n, path) => L.git(['rev-parse', L.prRef(U, n) + ':' + path], root);
	const added = new Map(); // путь шаблона → [PR]
	const alreadyIn = new Map(); // PR → новые шаблоны, которые уже в devel тем же файлом
	const ownNew = new Map(); // PR → сколько новых шаблонов, которых в devel нет или они другие
	const skipped = [];
	for (const n of prs) {
		const head = L.prRef(U, n);
		if (!L.gitOk(['rev-parse', '-q', '--verify', head + '^{commit}'], root)) {
			skipped.push('#' + n + ' — нет головы (скачайте без --no-fetch)');
			continue;
		}
		if (!L.gitOk(['merge-base', devel, head], root)) {
			skipped.push('#' + n + ' — нет общего предка с devel');
			continue;
		}
		const diff = L.git(['diff', '--name-status', '-M', devel + '...' + head, '--', prefix], root);
		for (const line of diff.split('\n').filter(Boolean)) {
			const parts = line.split('\t');
			const status = parts[0][0];
			const path = parts[parts.length - 1];
			const m = /^([^/]+)\/([^/]+\.js)$/.exec(path.slice(prefix.length));
			if (!m || !/^\d+$/.test(m[1])) continue;
			const c = category(m[1]);
			if (SERVICE_FILES.has(m[2])) {
				// main.js в новой категории — новая категория с первым шаблоном
				if (status === 'A' && m[2] === 'main.js') c.add.add(n);
				continue;
			}
			if (status === 'A') {
				// Тот же файл уже в devel (PR со старой базой несёт его общим коммитом) — ничего нового
				if (develFiles.has(path) && blobOf(n, path) === develFiles.get(path)) {
					alreadyIn.set(n, (alreadyIn.get(n) || []).concat(path));
					continue;
				}
				ownNew.set(n, (ownNew.get(n) || 0) + 1);
				c.add.add(n);
				if (!added.has(path)) added.set(path, []);
				added.get(path).push(n);
			} else if (status === 'M' || status === 'R') {
				c.modify.add(n);
			}
		}
	}

	// 4. Отчёт
	const out = [];
	const w = (s = '') => out.push(s);
	const rows = [...categories.values()].sort((a, b) => Number(a.name) - Number(b.name));
	w('# Набор ' + o.set + ': шаблоны и открытые PR');
	w();
	w('`' + devel + '` = `' + L.git(['rev-parse', '--short', devel], root) + '`; PR: ' + prs.length + '.');
	w();
	w('| Кат. | Шаблонов | PR: изм. | PR: новые |');
	w('|---|---|---|---|');
	for (const c of rows) w('| ' + c.name + ' | ' + c.templates + ' | ' + c.modify.size + ' | ' + c.add.size + ' |');
	const union = (key) => new Set(rows.flatMap((c) => [...c[key]])).size;
	w('| **ИТОГО** | ' + rows.reduce((s, c) => s + c.templates, 0) + ' | ' + union('modify') + ' | ' + union('add') + ' |');

	const inDevel = [...added].filter(([path]) => develFiles.has(path)).sort();
	const many = [...added].filter(([path, ns]) => ns.length > 1 && !develFiles.has(path)).sort();
	w();
	w('## Новый шаблон, а в devel уже есть другой с тем же путём: ' + (inDevel.length || 'нет'));
	w();
	w('Тот же файл, что в devel, сюда не попадает: его PR со старой базой несёт общим коммитом.');
	for (const [path, ns] of inDevel) w('- `' + path + '`: ' + ns.map((n) => '#' + n).join(', '));
	w();
	w('## Один новый шаблон — в нескольких PR: ' + (many.length || 'нет'));
	w();
	w('Одинаковые файлы — обычно общий коммит серии PR; разные — скорее одна задача, сделанная дважды.');
	for (const [path, ns] of many) {
		const same = new Set(ns.map((n) => blobOf(n, path))).size === 1;
		w('- `' + path + '`: ' + ns.map((n) => '#' + n).join(', ') + (same ? ' (файлы одинаковые)' : ' (**файлы разные**)'));
	}
	// Все новые шаблоны PR уже в devel тем же файлом — PR, скорее всего, влит другим PR
	const merged = [...alreadyIn].filter(([n]) => !ownNew.has(n)).sort((a, b) => a[0] - b[0]);
	w();
	w('## PR, все новые шаблоны которых уже в devel тем же файлом: ' + (merged.length || 'нет'));
	w();
	w('Скорее всего, их влил другой PR: проверить, осталось ли в PR что-то кроме них.');
	for (const [n, paths] of merged) w('- #' + n + ': ' + paths.map((p) => '`' + p + '`').join(', '));
	if (skipped.length) {
		w();
		w('Не проверены: ' + skipped.join('; ') + '.');
	}
	console.log(out.join('\n'));
	process.exitCode = inDevel.length || many.length || merged.length ? 1 : 0;
}

try {
	main();
} catch (e) {
	console.error(e.message);
	process.exit(2);
}
