#!/usr/bin/env node
'use strict';

/**
 * Подготовка ревью пачки PR (md/review_batch.md, пп. 1–3) одной командой.
 *
 * Как пользоваться:
 *   1. Один раз в корне репозитория — пакеты и remote на основной репозиторий:
 *        npm install && npm install --no-save grunt-cli canvas
 *        git remote add upstream https://github.com/nickkolok/chas-ege
 *   2. Отчёт по пачке (Markdown; первый запуск собирает каждый PR — это минуты):
 *        node dev/review-batch.js 3711 3717 3803 3804 > /tmp/batch.md
 *   3. Код и шаблоны PR — в ../wt-3711 и т. д.: там PR, слитый с базой, а build — копия
 *      его сборки:  cd ../wt-3711 && node build/dev/run-node-template.js --filepath zdn/… --json
 *      (графики jqplot — sh/headless-debug.mjs --screenshots: ему нужен dist/sh/otladka.html,
 *      его в ../wt-N кладёт ключ --dist; около 200 МБ на PR)
 *   4. После мержа чего-нибудь в devel — та же команда ещё раз: раздел «С прошлого
 *      запуска» скажет, что влито и задет ли бандл; неизменённое берётся из кеша (секунды).
 *   5. Кеш сам не чистится (каждый мерж в devel — новые сборки, по 25 МБ, с --dist — по 225 МБ):
 *      в конце отчёта — его размер; --prune удаляет сборки, не нужные этому запуску.
 *   gh нужен только для состояния PR (открыт или закрыт); без него — по git.
 *
 * Что делает:
 *  - скачивает devel, ветку документации и головы всех PR;
 *  - состояние PR: открыт, смёржен, закрыт (GitHub через gh, иначе по git);
 *  - ветку PR и silentpr к нему во всех известных форках: принят или сколько
 *    коммитов не принято;
 *  - что меняет каждый PR (по папкам), общие файлы, конфликты с базой и попарно (PR, слитых с базой);
 *  - раздел «Потребители»: на каждый PR в devel, который меняет lib/ или src/, — готовая
 *    команда dev/consumers-diff.js с --after-src N (шаблоны «после» — из PR): функции из диффа —
 *    --grep с --from-prs, слова словарей lx и массивы om.* с ними — --list <кеш>/consumers/N.list
 *    (шаблоны devel) и --grep с --from-prs (шаблоны открытых PR, которых в devel ещё нет);
 *  - собирает базу и каждый открытый PR, слитый с базой (без push и без рабочей
 *    копии), и прогоняет npm test: тестов, прибавка к базе, «Не удалось загрузить», новые файлы тестов,
 *    имена упавших тестов и лог npm test (<кеш>/logs/<дерево>.test.log);
 *  - заводит рабочие копии ../wt-<N> на слиянии PR с базой, build — копия сборки
 *    (grunt в копии не трогает кеш), с --dist — и dist (нужен sh/headless-debug.mjs);
 *  - последний раздел — описания PR (поиском GitHub, и у закрытых): утверждения о первых коммитах,
 *    их сверяют с нынешним диффом;
 *  - в «Сборках» — таблица: сборка, дерево git, каталог, рабочая копия и прогоны
 *    dev/consumers-diff.js, у которых «после» — эта сборка (журнал <кеш>/consumers-runs.jsonl).
 *
 * Сборки кешируются по дереву git (по умолчанию в $TMPDIR/chas-review): повторный
 * запуск без изменений ничего не пересобирает. Повторный запуск печатает, что
 * изменилось с прошлого: куда ушёл devel и какие PR в него влиты, задели ли они
 * бандл (lib/, src/), у каких PR сменилась голова (например, принят silentpr)
 * или состояние. Так пачку удобно пересматривать после каждого мержа: смёржённые
 * PR уходят в одну строку, остальные пересобираются уже поверх нового devel.
 *
 * Отчёт — Markdown в stdout, ход работы — в stderr. В ходе работы у каждой готовой сборки —
 * её каталог и итог тестов: её раннер (<каталог>/dev/run-node-template.js) можно запускать,
 * не дожидаясь отчёта по всей пачке.
 *
 * Ключи:
 *   --jobs N          параллельных сборок (по умолчанию половина ядер)
 *   --cache DIR       каталог кеша сборок и состояния
 *   --no-build        без сборок и тестов (только карта пачки)
 *   --no-silentpr     не искать ветки PR и silentpr в форках
 *   --no-bodies       без раздела «Описания PR» (описания — из того же запроса, что и состояние PR)
 *   --forks a,b       дополнительные форки для поиска silentpr
 *   --worktrees DIR   где заводить рабочие копии wt-<N> (по умолчанию — рядом с репозиторием)
 *   --no-worktrees    не заводить рабочие копии
 *   --dist            хранить dist/ сборок в кеше и копировать его в ../wt-<N>
 *                     (по умолчанию нет: около 200 МБ на сборку, а нужен он только графикам)
 *   --prune           после отчёта удалить из кеша сборки, не нужные этому запуску и не нужные
 *                     никому --prune-hours часов (сборки прошлых devel и старых пачек; сборки
 *                     параллельной пачки или идущего consumers-diff.js — нет: им пользовались сейчас)
 *   --prune-hours H   сколько часов сборка без обращений ещё не считается ненужной (по умолчанию 24;
 *                     0 — удалить всё, что не нужно этому запуску)
 *
 * Колонка silentpr: «форк: принят» или «не принято N» (N — свои коммиты silentpr: без коммитов
 * devel и ветки документации и без слияний; слияния с базой — в скобках: «и слияний с базой M»);
 * «принят, кроме слияния с базой» — в ветке осталось только слияние; «—» — silentpr ни в одном форке нет;
 * «ветка PR не найдена» — искать было не по чему (автор или ветка PR неизвестны);
 * «не искали» — с --no-silentpr.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const L = require('./review-lib.js');

// Словари: правка в них — не правка функции, потребители ищутся иначе (md/vocabulary.md)
const LX_FILES = ['lib/lx.js', 'lib/lxnar.js', 'lib/lxsoch.js', 'lib/lxchisl.js'];
// Словари, которые читает одна функция: их потребители — вызовы этой функции
const DICT_READERS = { 'lib/lxskl.js': 'sklonlxkand', 'lib/lxglagol.js': 'selectVerbGender', 'lib/lxkratk.js': 'selectParticipleGender' };

/**
 * Синонимы функций из lib/namealias.js: пары [синоним, имя] из строк «var sl=sluchch;»
 * и «String.prototype.ts=String.prototype.toStandart;»
 */
function functionAliases(root, ref) {
	let text = '';
	try {
		text = L.git(['show', ref + ':lib/namealias.js'], root);
	} catch (e) {
		return [];
	}
	const pairs = [];
	for (const line of text.split('\n')) {
		const m = /^\s*var\s+([A-Za-z_$][\w$]*)\s*=\s*([A-Za-z_$][\w$]*)\s*;/.exec(line) ||
			/^\s*[\w$.]+\.prototype\.([A-Za-z_$][\w$]*)\s*=\s*[\w$.]+\.prototype\.([A-Za-z_$][\w$]*)\s*;/.exec(line);
		if (m) pairs.push([m[1], m[2]]);
	}
	return pairs;
}

/**
 * Что искать у потребителей правки lib/ и src/ (база..слияние PR с базой), по диффу:
 * - functions — изменённые и новые функции: заголовки ханков (git пишет там функцию, внутри
 *   которой правка) и строки «function f(» и «X.prototype.f =» среди добавленных;
 * - words — изменённые слова словарей lx (их ключи в добавленных и удалённых строках,
 *   а если там ключа нет — ключ статьи из заголовка ханка);
 * - om — массивы om.* из lib/osnmas.js.
 * Заголовки — подсказка, а не список: правка сразу после функции попадает в заголовок
 * с её именем (md/review_batch.md, «Порядок работы»). Поэтому функция верхнего уровня
 * («function f(» в начале строки, до первой «}» в начале строки) из заголовка берётся,
 * только если правка задевает её тело: у #3862 строки после selectVerbGender давали
 * в заголовке selectVerbGender. К функциям добавляются их синонимы из lib/namealias.js:
 * шаблоны зовут sluchch как sl (908 шаблонов devel против 348, ноябрь 2026)
 */
function consumerHints(root, from, to) {
	const functions = new Set();
	const words = new Set();
	const om = new Set();
	const diff = L.git(['diff', '-U0', from, to, '--', 'lib', 'src'], root);
	let file = '';
	let hunk = null;
	// Файлы lib/, src/ в to — по строкам: где начинается и кончается функция из заголовка
	const texts = new Map();
	const newLines = (name) => {
		if (!texts.has(name)) {
			let text = '';
			try {
				text = L.git(['show', to + ':' + name], root);
			} catch (e) { /* файла в to нет */ }
			texts.set(name, text.split('\n'));
		}
		return texts.get(name);
	};
	const flush = () => {
		if (!hunk) return;
		if (LX_FILES.includes(file)) {
			const keys = hunk.lines.join('\n').match(/\blx\[['"]([^'"]+)['"]\]/g) || [];
			if (keys.length) keys.forEach((k) => words.add(k.slice(4, -2)));
			else if (/^lx\[['"]([^'"]+)['"]\]/.test(hunk.header)) words.add(/^lx\[['"]([^'"]+)['"]\]/.exec(hunk.header)[1]);
		} else if (DICT_READERS[file]) {
			functions.add(DICT_READERS[file]);
		} else if (file === 'lib/osnmas.js') {
			(hunk.lines.concat(hunk.header).join('\n').match(/\bom\.([A-Za-z_]\w*)/g) || []).forEach((m) => om.add(m.slice(3)));
		} else {
			const h = /(?:function\s+([A-Za-z_$][\w$]*)\s*\(|([A-Za-z_$][\w$]*)\s*[:=]\s*function\b|prototype\.([A-Za-z_$][\w$]*)\s*=)/.exec(hunk.header);
			if (h && !L.outsideTopLevelFunction(newLines(file), h[1], hunk)) functions.add(h[1] || h[2] || h[3]);
			// Метод объекта («setDilationTask: function» внутри «chas2.task = {»): в заголовке ханка его нет
			else if (!h) {
				const method = L.enclosingMethod(newLines(file), hunk);
				if (method) functions.add(method);
			}
			hunk.lines.filter((l) => l.startsWith('+')).forEach((l) => {
				const m = /(?:\bfunction\s+([A-Za-z_$][\w$]*)\s*\(|prototype\.([A-Za-z_$][\w$]*)\s*=)/.exec(l);
				if (m) functions.add(m[1] || m[2]);
			});
		}
		hunk = null;
	};
	for (const line of diff.split('\n')) {
		const f = /^diff --git a\/\S+ b\/(\S+)/.exec(line);
		if (f) {
			flush();
			file = f[1];
			continue;
		}
		const h = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@ ?(.*)$/.exec(line);
		if (h) {
			flush();
			hunk = { header: h[3], start: Number(h[1]), count: h[2] === undefined ? 1 : Number(h[2]), lines: [] };
			continue;
		}
		if (hunk && /^[+-]/.test(line) && !/^(\+\+\+|---) /.test(line)) hunk.lines.push(line);
	}
	flush();
	for (const [alias, name] of functionAliases(root, to)) {
		if (functions.has(name)) functions.add(alias);
		else if (functions.has(alias)) functions.add(name);
	}
	return { functions: [...functions].sort(), words: [...words].sort(), om: [...om].sort() };
}

/**
 * Регулярные выражения (git grep -E) для шаблонов со словами words: слово в кавычках и слово,
 * которое кончается им (новый ключ lx — ещё и окончание несловарных слов: lx['ёж'] и «чертёж»,
 * md/vocabulary.md), и с массивами om.*, decor.* (из ref), где слово есть
 */
function wordPatterns(root, ref, words, om) {
	const pats = [];
	words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
		.forEach((w) => pats.push('[\'"]' + w + '[\'"]', '[^ \'"]' + w + '[\'"]'));
	om.forEach((a) => pats.push('om\\.' + a + '\\b'));
	// Массивы om.* и decor.*, где слово есть: шаблон пишет om.trickyColors, а не 'синий'.
	// Массив — последнее «om.X =» или «decor.X =» выше строки со словом (так и в многострочных)
	for (const file of ['lib/osnmas.js', 'lib/decorations.js']) {
		let current = null;
		let text = '';
		try {
			text = L.git(['show', ref + ':' + file], root);
		} catch (e) { /* файла нет */ }
		for (const line of text.split('\n')) {
			const a = /^\s*((?:om|decor)\.[A-Za-z_]\w*)\s*=/.exec(line);
			if (a) current = a[1];
			if (current && words.some((w) => line.includes('\'' + w + '\'') || line.includes('"' + w + '"'))) {
				pats.push(current.replace('.', '\\.') + '\\b');
			}
		}
	}
	return [...new Set(pats)];
}

/** Шаблоны ref, где есть хоть одно из выражений pats (wordPatterns) */
function wordTemplates(root, ref, pats) {
	if (!pats.length) return [];
	let r = '';
	try {
		r = L.git(['grep', '-l', '-E'].concat(...pats.map((p) => ['-e', p]), [ref, '--', 'zdn']), root);
	} catch (e) { /* ничего не найдено */ }
	return [...new Set(r.split('\n').filter(Boolean).map((l) => l.slice(ref.length + 1)))]
		.filter((f) => f.endsWith('.js') && !/\/(main|fipi)\.js$/.test(f)).sort();
}

/** Строка для bash в одинарных кавычках: в выражениях со словами есть и ', и " */
function shellQuote(s) {
	return '\'' + s.replace(/'/g, '\'\\\'\'') + '\'';
}

const USAGE = 'Использование: node dev/review-batch.js N1 N2 … [--jobs N] [--cache DIR] [--no-build] [--no-silentpr] [--no-bodies] [--forks a,b] [--worktrees DIR | --no-worktrees] [--dist] [--prune]';

function parseArgs(argv) {
	const o = { prs: [], jobs: Math.max(1, Math.floor(os.cpus().length / 2)), cache: null, build: true,
		silentpr: true, bodies: true, forks: [], worktrees: undefined, dist: false, prune: false, pruneHours: 24 };
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i];
		const value = () => {
			if (argv[i + 1] === undefined) throw new Error('Ключ ' + a + ' требует значения.');
			return argv[++i];
		};
		if (/^#?\d+$/.test(a)) o.prs.push(Number(a.replace('#', '')));
		else if (a === '--jobs') o.jobs = Math.max(1, parseInt(value(), 10) || 1);
		else if (a === '--cache') o.cache = value();
		else if (a === '--no-build') o.build = false;
		else if (a === '--no-silentpr') o.silentpr = false;
		else if (a === '--no-bodies') o.bodies = false;
		else if (a === '--forks') o.forks = value().split(',').filter(Boolean);
		else if (a === '--worktrees') o.worktrees = value();
		else if (a === '--no-worktrees') o.worktrees = null;
		else if (a === '--dist') o.dist = true;
		else if (a === '--prune') o.prune = true;
		else if (a === '--prune-hours') {
			o.pruneHours = Number(value());
			if (!(o.pruneHours >= 0)) throw new Error('--prune-hours — число часов, не меньше 0.');
		}
		else if (a === '-h' || a === '--help') {
			console.log(USAGE);
			process.exit(0);
		} else throw new Error('Непонятный аргумент ' + a + '.\n' + USAGE);
	}
	if (!o.prs.length) throw new Error('Не указаны номера PR.\n' + USAGE);
	o.prs = [...new Set(o.prs)];
	return o;
}

const short = (sha) => (sha || '').slice(0, 9);

/**
 * Имена упавших тестов для колонки «тесты»: до трёх, остальные — числом. У сборки из кеша,
 * собранной до того, как review-lib.js начал их сохранять, имён нет — пусто
 */
function failedNames(b) {
	const names = b.failedTests || [];
	if (!names.length) return '';
	return ': ' + names.slice(0, 3).map((s) => '«' + s.replace(/\|/g, '\\|') + '»').join(', ') +
		(names.length > 3 ? ' и ещё ' + (names.length - 3) : '');
}
const say = (...a) => console.error(...a);

async function main() {
	const o = parseArgs(process.argv.slice(2));
	const root = L.repoRoot();
	const U = L.upstreamRemote(root);
	const cache = L.cacheDir(o.cache);
	const prev = L.loadState(cache);

	say('fetch ' + U + ' …');
	L.fetchAll(root, U);
	const head = {};
	const missingHead = [];
	for (const n of o.prs) {
		if (L.gitOk(['rev-parse', '--verify', '--quiet', L.prRef(U, n)], root)) head[n] = L.git(['rev-parse', L.prRef(U, n)], root);
		else missingHead.push(n);
	}
	if (missingHead.length) throw new Error('Нет PR с номерами ' + missingHead.join(', ') + ' в ' + U + '.');
	const devel = L.git(['rev-parse', U + '/devel'], root);
	const docBranch = L.git(['rev-parse', U + '/' + L.DOC_BRANCH], root);

	say('сведения о PR с GitHub …');
	const gh = L.githubInfo(o.prs);

	// Состояние: GitHub, а смёржен ли — ещё и по git (PR вливаются merge-коммитом)
	const pr = {};
	for (const n of o.prs) {
		const g = gh[n] || {};
		const base = L.prBase(root, U, n, g);
		const merged = L.gitOk(['merge-base', '--is-ancestor', head[n], U + '/' + base], root);
		let state = merged || g.state === 'merged' ? 'merged' : g.state === 'open' ? 'open'
			: g.state === 'closed' || g.state === 'not-open' ? 'closed' : 'unknown';
		pr[n] = { n, head: head[n], base, state, author: g.author || null, title: g.title || '', branch: g.branch || null };
	}
	const live = o.prs.filter((n) => pr[n].state !== 'merged' && pr[n].state !== 'closed');
	for (const n of o.prs) {
		if (pr[n].state !== 'merged' || pr[n].author) continue;
		const m = /from ([^/\s]+)\/(\S+)/.exec(L.git(['log', '-1', '--merges', '--format=%s', '--grep=^Merge pull request #' + n + ' from',
			U + '/' + pr[n].base], root));
		if (m) Object.assign(pr[n], { author: m[1], branch: m[2] });
	}

	// Ветки PR и silentpr в форках
	if (o.silentpr) {
		const forks = [...new Set(L.KNOWN_FORKS.concat(o.forks, o.prs.map((n) => pr[n].author).filter(Boolean))
			.map((f) => f.toLowerCase()))];
		say('ветки форков (' + forks.length + ') …');
		const branches = new Map(await L.pool(forks, 8, async (f) => [f, await L.forkBranches(f)]));
		for (const n of live) {
			const p = pr[n];
			if (!p.branch || !p.author) {
				for (const [f, map] of branches) {
					for (const [b, sha] of map) {
						if (sha === p.head && !b.startsWith('silentpr/') && (!p.author || p.author.toLowerCase() === f)) {
							p.author = p.author || f;
							p.branch = p.branch || b;
						}
					}
				}
			}
			p.silentpr = [];
			if (!p.author || !p.branch) {
				p.silentprNote = 'ветка PR не найдена';
				continue;
			}
			const name = 'silentpr/' + p.author.toLowerCase() + '/' + p.branch;
			for (const [f, map] of branches) {
				if (!map.has(name)) continue;
				const local = 'refs/remotes/review-silentpr/' + f + '/' + p.author.toLowerCase() + '/' + p.branch;
				L.git(['fetch', '--quiet', '--no-tags', 'https://github.com/' + f + '/chas-ege', '+refs/heads/' + name + ':' + local], root);
				// Непринятые — те, которых нет в PR и под другим хешем: коммит, перенесённый
				// в PR через cherry-pick (тот же патч), принят. Коммиты базы (devel и ветки
				// документации) не считаются: silentpr со слитым в него devel иначе давал
				// «не принято 574» при одном своём коммите. Слияния — отдельно: правки в них нет
				const count = (kind) => Number(L.git(['rev-list', '--count', '--cherry-pick', '--right-only', kind,
					p.head + '...' + local, '--not', U + '/devel', U + '/' + L.DOC_BRANCH], root));
				const pending = count('--no-merges');
				const merges = count('--merges');
				// Непринятые коммиты могли устареть: сольётся ли silentpr с нынешней головой PR
				const m = pending ? L.tryMerge(root, p.head, local) : null;
				p.silentpr.push({ fork: f, branch: name, pending, merges, clean: !m || !m.conflict, failed: m && m.failed });
			}
		}
	}

	// Карта пачки. Для открытых PR — что PR на самом деле добавит к базе (база..слияние):
	// общий коммит, уже влитый в базу другим PR, сюда не попадает. При конфликте — база...PR.
	for (const n of o.prs) {
		const p = pr[n];
		if (live.includes(n)) p.merge = L.tryMerge(root, p.head, U + '/' + p.base);
		const range = p.merge && !p.merge.conflict ? [U + '/' + p.base, p.merge.commit] : [U + '/' + p.base + '...' + p.head];
		const files = L.git(['diff', '--name-only'].concat(range), root).split('\n').filter(Boolean);
		p.files = files;
		const dirs = {};
		files.forEach((f) => {
			const d = f.includes('/') ? f.split('/')[0] : f;
			dirs[d] = (dirs[d] || 0) + 1;
		});
		p.dirs = Object.keys(dirs).sort().map((d) => d + ' ' + dirs[d]).join(', ');
		p.behind = Number(L.git(['rev-list', '--count', p.head + '..' + U + '/' + p.base], root));
	}
	const fileCount = {};
	live.forEach((n) => pr[n].files.forEach((f) => { (fileCount[f] = fileCount[f] || []).push(n); }));
	const shared = Object.entries(fileCount).filter(([, ns]) => ns.length > 1);
	const pairConflicts = [];
	for (const a of live) {
		for (const b of live) {
			// PR в разные ветки (devel и ветка документации) вместе не сливаются: их не сравниваем
			if (a >= b || pr[a].base !== pr[b].base) continue;
			// Сравниваются PR, слитые с базой, — то, что получится после мержа: у PR со старой базой
			// голова может конфликтовать с другим PR в том, что база уже свела
			// (так было у #3717 и #3806 в lib/rectilinearSolid.js после мержа #3798)
			const side = (n) => (pr[n].merge.conflict ? pr[n].head : pr[n].merge.commit);
			const m = L.tryMerge(root, side(a), side(b));
			if (!m.conflict) continue;
			// Конфликт пары — только в файлах, которые меняют оба PR. У PR, слитых с базой, других
			// и не бывает; а голова PR, который с базой не сливается, конфликтует со слиянием
			// другого PR во всём, что база поменяла после ответвления, — и «конфликт» выходил
			// у пар, где второй PR этих файлов вовсе не трогает (#3563 и #3913: main.js при
			// правке одного dev/review-batch.js; ревью 01.12.2026). Сбой merge-tree — как есть
			const files = m.failed ? m.conflict :
				m.conflict.filter((f) => pr[a].files.includes(f) && pr[b].files.includes(f));
			if (!files.length) continue;
			const stale = [a, b].filter((n) => pr[n].merge.conflict);
			pairConflicts.push([a, b, files, stale]);
		}
	}

	// Сборки: база и каждый открытый PR, слитый с базой (PR только в md/ не собираются)
	const builds = {};
	if (o.build) {
		const jobs = [{ key: 'devel', commit: devel }];
		for (const n of live) {
			if (pr[n].base === 'devel' && pr[n].merge && !pr[n].merge.conflict) jobs.push({ key: n, commit: pr[n].merge.commit });
			else if (pr[n].base === 'devel') jobs.push({ key: n, commit: pr[n].head, unmerged: true });
		}
		say('сборки: ' + jobs.length + ' (параллельно ' + o.jobs + ') …');
		await L.pool(jobs, o.jobs, async (j) => {
			const t0 = Date.now();
			builds[j.key] = Object.assign({ unmerged: !!j.unmerged }, await L.buildCommit(root, j.commit, { cache, dist: o.dist }));
			const b = builds[j.key];
			// Каталог — сразу: пока собираются остальные, этот PR уже можно гонять раннером сборки
			const done = b.error ? b.error : (b.cached ? 'из кеша' : 'собрано за ' + Math.round((Date.now() - t0) / 1000) + ' с') +
				(b.tests ? ', тестов ' + b.tests.total + (b.tests.failed ? ', упало ' + b.tests.failed : '') : '') + ' — ' + b.dir;
			say('  ' + (j.key === 'devel' ? 'devel' : '#' + j.key) +
				(j.unmerged ? ' (голова как есть: слияние с базой даёт конфликт)' : '') + ': ' + done);
		});
	}

	// Рабочие копии на слиянии PR с базой; build и dist — копии сборки из кеша
	const worktrees = {};
	if (o.worktrees !== null && o.build) {
		const wtRoot = path.resolve(o.worktrees || path.join(root, '..'));
		for (const n of live) {
			const b = builds[n];
			if (!b || !b.dir) continue;
			const wt = path.join(wtRoot, 'wt-' + n);
			if (fs.existsSync(wt)) {
				if (!L.gitOk(['rev-parse', '--is-inside-work-tree'], wt) || L.git(['status', '--porcelain', '--untracked-files=no'], wt)) {
					say('  ' + wt + ': не рабочая копия git или есть незакоммиченные правки — не трогаю');
					continue;
				}
				L.git(['checkout', '--quiet', '--detach', b.commit], wt);
			} else {
				L.git(['worktree', 'add', '--quiet', '--detach', wt, b.commit], root);
			}
			const nmLink = path.join(wt, 'node_modules');
			let nm = null;
			try {
				nm = fs.lstatSync(nmLink);
			} catch (e) { /* нет */ }
			if (nm && !nm.isSymbolicLink()) {
				say('  ' + nmLink + ' — настоящий каталог, ссылку не ставлю');
			} else {
				if (nm) fs.unlinkSync(nmLink);
				fs.symlinkSync(L.nodeModules(root), nmLink);
			}
			// build — копия сборки из кеша, а не ссылка: grunt в рабочей копии (например, после
			// правки под silentpr) пишет в build/, и через ссылку переписал бы кешированную сборку
			// исходного дерева — consumers-diff.js потом молча брал бы чужую сборку. Копия — 23 МБ, секунда.
			// Своя сборка того же дерева не трогается; копия прошлого запуска для другого дерева заменяется
			const buildDir = path.join(wt, 'build');
			let st = null;
			try {
				st = fs.lstatSync(buildDir);
			} catch (e) { /* нет */ }
			const builtTree = st && !st.isSymbolicLink() ? (L.readMeta(buildDir) || {}).tree : null;
			let copied = false;
			if (!st || st.isSymbolicLink() || (builtTree && builtTree !== b.tree)) {
				fs.rmSync(buildDir, { recursive: true, force: true });
				fs.cpSync(b.dir, buildDir, { recursive: true });
				copied = true;
			} else if (!builtTree) {
				say('  ' + buildDir + ' — своя сборка без review-meta.json, не трогаю');
			}
			// dist — тоже копия (страница отладки для sh/headless-debug.mjs, около 200 МБ, пара секунд), но
			// только с --dist: вместе с build, когда тот скопирован заново, или если dist нет, а build —
			// из кеша того же дерева. Без --dist копия dist прошлого запуска для другого дерева удаляется:
			// она не соответствовала бы новой сборке
			const distDir = path.join(wt, 'dist');
			if (o.dist && b.distDir && (copied || (builtTree === b.tree && !fs.existsSync(distDir)))) {
				fs.rmSync(distDir, { recursive: true, force: true });
				fs.cpSync(b.distDir, distDir, { recursive: true });
			} else if (!o.dist && copied) {
				fs.rmSync(distDir, { recursive: true, force: true });
			}
			worktrees[n] = wt;
		}
	}

	// Отчёт
	const out = [];
	const w = (s) => out.push(s === undefined ? '' : s);
	w('# Пачка: ' + o.prs.map((n) => '#' + n).join(' '));
	w();
	w('`' + U + '/devel` = `' + short(devel) + '`, `' + L.DOC_BRANCH + '` = `' + short(docBranch) + '`' +
		(builds.devel && builds.devel.tests ? '; тестов в devel: ' + builds.devel.tests.total : ''));
	if (prev.devel) {
		const changes = [];
		if (prev.devel !== devel) {
			const mergedSince = L.gitOk(['merge-base', '--is-ancestor', prev.devel, devel], root)
				? L.git(['log', '--merges', '--format=%s', prev.devel + '..' + devel], root).split('\n')
					.map((s) => (/Merge pull request #(\d+)/.exec(s) || [])[1]).filter(Boolean)
				: null;
			changes.push('devel: `' + short(prev.devel) + '` → `' + short(devel) + '`' +
				(mergedSince ? (mergedSince.length ? ', влиты: ' + mergedSince.map((x) => '#' + x).join(', ') : ', без PR') : ' (не вперёд!)'));
			// Что перепроверять: lib/ и src/ меняют бандл — потребителей (dev/consumers-diff.js) стоит
			// прогнать заново; если затронуты только zdn/, md/ и т. п., хватает тестов и конфликтов из этого отчёта
			const touched = {};
			L.git(['diff', '--name-only', prev.devel, devel], root).split('\n').filter(Boolean).forEach((f) => {
				const d = f.split('/')[0];
				touched[d] = (touched[d] || 0) + 1;
			});
			const bundle = ['lib', 'src'].filter((d) => touched[d]);
			changes.push('в devel изменены: ' + Object.keys(touched).sort().map((d) => d + ' ' + touched[d]).join(', ') +
				(bundle.length ? ' — бандл другой (' + bundle.join(', ') + '): потребителей прогнать заново' : ' — бандл прежний'));
		}
		for (const n of o.prs) {
			const was = prev.prs && prev.prs[n];
			if (!was) continue;
			if (was.head !== pr[n].head) changes.push('#' + n + ': голова `' + short(was.head) + '` → `' + short(pr[n].head) + '`');
			if (was.state !== pr[n].state) changes.push('#' + n + ': ' + was.state + ' → ' + pr[n].state);
		}
		w();
		w('## С прошлого запуска (' + prev.time + ')');
		w();
		w(changes.length ? changes.map((c) => '- ' + c).join('\n') : '- ничего не изменилось');
	}
	w();
	w('## PR');
	w();
	const stateName = { open: 'открыт', merged: '**смёржен**', closed: '**закрыт**', unknown: 'открыт?' };
	w('| PR | состояние | автор:ветка | база | меняет | отстаёт | слияние с базой | тесты | silentpr |');
	w('|---|---|---|---|---|---|---|---|---|');
	for (const n of o.prs) {
		const p = pr[n];
		if (!live.includes(n)) {
			w('| #' + n + ' | ' + stateName[p.state] + ' | ' + (p.author || '?') + ':' + (p.branch || '?') + ' | ' + p.base + ' |  |  |  |  |  |');
			continue;
		}
		const b = builds[n];
		const base = builds.devel && builds.devel.tests ? builds.devel.tests.total : null;
		let tests = '';
		if (b && b.error) tests = '❌ ' + b.error;
		else if (b && b.tests) {
			tests = b.tests.total + (base !== null ? ' (' + (b.tests.total - base >= 0 ? '+' : '') + (b.tests.total - base) + ')' : '') +
				(b.tests.failed ? ', ❌ упало ' + b.tests.failed + failedNames(b) : '') +
				(b.loadFailures.length ? ', ❌ ' + b.loadFailures.length + '× «Не удалось загрузить»' : '') +
				(b.unmerged ? ' (голова как есть)' : '');
			// Новые файлы тестов: подключённые в сборке PR, но не в сборке базы
			const baseFiles = builds.devel && builds.devel.testFiles;
			if (b.testFiles && baseFiles) {
				const added = b.testFiles.filter((f) => !baseFiles.includes(f));
				if (added.length) tests += '; подключены: ' + added.map((f) => '`' + f + '`').join(', ');
			}
			if ((b.tests.failed || b.loadFailures.length) && b.testLog) tests += '; лог: `' + b.testLog + '`';
		} else if (b) tests = '❌ итог тестов не найден' + (b.testLog ? ', лог: `' + b.testLog + '`' : '');
		const sp = !o.silentpr ? 'не искали' : p.silentprNote ? p.silentprNote : !p.silentpr.length ? '—'
			: p.silentpr.map((s) => s.fork + ': ' + (s.pending ? 'не принято ' + s.pending +
				(s.merges ? ' (и слияний с базой ' + s.merges + ')' : '') +
				(s.failed ? ', ❌ ' + s.failed : s.clean ? '' : ', ❌ конфликт с головой PR')
				: s.merges ? 'принят, кроме слияния с базой' : 'принят')).join('; ');
		w('| #' + n + ' | ' + stateName[p.state] + ' | ' + (p.author || '?') + ':' + (p.branch || '?') + ' | ' + p.base +
			' | ' + p.dirs + ' | ' + p.behind + ' | ' + (p.merge.conflict ? '❌ ' + p.merge.conflict.join(', ') : 'без конфликтов') +
			' | ' + tests + ' | ' + sp + ' |');
	}
	w();
	w('## Связи');
	w();
	w('Общие файлы: ' + (shared.length ? '' : 'нет'));
	shared.forEach(([f, ns]) => w('- `' + f + '`: ' + ns.map((x) => '#' + x).join(', ')));
	w();
	w('Конфликты между PR: ' + (pairConflicts.length ? '' : 'нет'));
	pairConflicts.forEach(([a, b, files, stale]) => w('- #' + a + ' и #' + b + ': ' + files.map((f) => '`' + f + '`').join(', ') +
		(stale.length ? ' (' + stale.map((x) => '#' + x).join(', ') + ' с базой не сливается — по ' +
			(stale.length > 1 ? 'головам' : 'голове') + ': конфликт может быть и с тем, что база уже свела)' : '')));

	// Потребители: готовая команда dev/consumers-diff.js на каждый PR в devel, который меняет lib/ или src/.
	// Всегда с --after-src N: иначе «после» — шаблоны из базы, и шаблон, который PR сам чинит,
	// выглядит сломанным (514110 в #3847). Слова словарей — списком шаблонов в файле (--list),
	// функции — --grep с --from-prs (шаблоны открытых PR тоже)
	const consumerPrs = live.filter((n) => pr[n].base === 'devel' && pr[n].files.some((f) => /^(lib|src)\//.test(f)));
	if (consumerPrs.length) {
		w();
		w('## Потребители');
		w();
		w('Команды `dev/consumers-diff.js` — по диффу PR, слитого с базой. Функции взяты из заголовков ханков и новых');
		w('определений — это подсказка, а не полный список; слова словарей — шаблоны со словом в кавычках и со словом,');
		w('которое им кончается ([Склонение](md/vocabulary.md), «Кто читает словари»). Шаблоны «после» — из PR (`--after-src`).');
		const listDir = path.join(cache, 'consumers');
		fs.mkdirSync(listDir, { recursive: true });
		for (const n of consumerPrs) {
			const p = pr[n];
			const merged = p.merge && !p.merge.conflict;
			const to = merged ? p.merge.commit : p.head;
			// PR, который с базой не сливается: слияния нет, и дифф devel..голова принёс бы
			// все правки devel после ответвления PR (у #3218 — 60 «функций» и 70 «слов»,
			// мужские имена из #3845). Тогда — от общего предка, то есть только правки самого PR
			let from = U + '/devel';
			if (!merged) {
				try {
					from = L.git(['merge-base', U + '/devel', p.head], root).trim();
				} catch (e) { /* общего предка нет — как раньше, от devel */ }
			}
			const h = consumerHints(root, from, to);
			const pats = wordPatterns(root, U + '/devel', h.words, h.om);
			const tpl = wordTemplates(root, U + '/devel', pats);
			const what = [];
			if (h.functions.length) what.push('функции ' + h.functions.map((f) => '`' + f + '`').join(', '));
			if (h.words.length) what.push('слова ' + h.words.map((x) => '`' + x + '`').join(', '));
			if (h.om.length) what.push('массивы ' + h.om.map((x) => '`om.' + x + '`').join(', '));
			w();
			w('- #' + n + ': ' + (what.length ? what.join('; ') : 'ни функций, ни слов в диффе не нашлось — смотреть дифф') +
				(tpl.length ? '; шаблонов со словами и массивами — ' + tpl.length : '') +
				(merged ? '' : ' (PR не сливается с базой: функции и слова — по правкам самого PR от общего предка)'));
			if (!h.functions.length && !pats.length) continue;
			const args = ['--before', 'devel', '--after', String(n), '--after-src', String(n)];
			if (tpl.length) {
				const listFile = path.join(listDir, n + '.list');
				fs.writeFileSync(listFile, tpl.join('\n') + '\n');
				args.push('--list', listFile);
			}
			if (h.functions.length) args.push('--grep', '\'\\b(' + h.functions.join('|') + ')\\(\'');
			// Слова — ещё и в шаблонах открытых PR: шаблона, которому нужна новая статья словаря
			// (27085 из #1047 и lxsoch из #3885), в devel ещё нет, и --list его не находит
			if (pats.length) args.push('--grep', shellQuote(pats.join('|')));
			if (h.functions.length || pats.length) args.push('--from-prs');
			const outBase = path.join(os.tmpdir(), 'cd-' + n);
			w();
			w('  ```bash');
			w('  node dev/consumers-diff.js ' + args.join(' ') + ' --out ' + outBase + ' > ' + outBase + '.md 2> ' + outBase + '.err');
			w('  ```');
		}
	}
	if (o.build) {
		w();
		w('## Сборки');
		w();
		w('Раннер сборки: `node <сборка>/dev/run-node-template.js --filepath zdn/… --iterations 300 --seed 1 --json`.');
		w();
		// Прогоны dev/consumers-diff.js, у которых «после» — эта сборка (по дереву git): номер PR
		// ведёт к каталогу --out с JSON и report.md. Самые свежие — первыми, до трёх
		const runs = L.consumersRuns(cache).reverse();
		const cell = (s) => String(s).replace(/\|/g, '\\|');
		w('| сборка | дерево | каталог сборки | рабочая копия | consumers-diff на ней («после») |');
		w('|---|---|---|---|---|');
		for (const key of Object.keys(builds)) {
			const b = builds[key];
			const mine = b.tree ? runs.filter((r) => r.afterTree === b.tree) : [];
			const shown = mine.slice(0, 3).map((r) => '`' + r.out + '` (' + r.time.slice(0, 16).replace('T', ' ') + ', ' +
				r.before + ' → ' + r.after + '): ' + r.summary.replace(/^\*\*[^*]*\*\*:\s*/, ''));
			w('| ' + (key === 'devel' ? 'devel' : '#' + key) + ' | ' + (b.tree ? '`' + b.tree.slice(0, 12) + '`' : '') +
				' | `' + (b.dir || b.error) + '` | ' + (worktrees[key] ? '`' + worktrees[key] + '`' : '') + ' | ' +
				cell(shown.join('<br>') + (mine.length > 3 ? '<br>и ещё ' + (mine.length - 3) : '')) + ' |');
		}
		// Кеш сам не чистится: размер и то, что можно удалить, — в отчёт; --prune удаляет
		const keep = new Set(Object.values(builds).filter((b) => b.dir).map((b) => b.tree));
		const u = L.cacheUsage(cache, keep, o.pruneHours);
		const mb = (kb) => Math.round(kb / 1024) + ' МБ';
		const unused = u.trees.filter((t) => !t.used);
		w();
		w('Кеш `' + cache + '`: сборок ' + u.trees.length + ', ' + mb(u.kb) + '; не нужны этому запуску — ' +
			unused.length + ', из них без обращений ' + o.pruneHours + ' ч — ' + u.stale.length + ', ' + mb(u.staleKb) +
			(o.prune ? '' : u.staleKb ? ' (удалит `--prune`)' : ''));
		if (o.prune) {
			const r = L.pruneCache(cache, keep, o.pruneHours);
			w('`--prune`: удалено сборок ' + r.count + ', ' + mb(r.kb) + '.');
		}
	}
	// Описания — последним разделом: они длинные, а нужны с самого начала ревью (что PR обещает,
	// с чем связан). Описание — утверждения о первых коммитах: сверять с нынешним диффом
	// Описания — из того же запроса, что и состояние (githubInfo: REST или поиск с номерами)
	if (o.bodies) {
		const known = o.prs.filter((n) => gh[n] && gh[n].body !== undefined);
		w();
		w('## Описания PR');
		if (!known.length) {
			w();
			w('Ни REST, ни поиск GitHub недоступны (нужен `gh`): описаний нет.');
		}
		for (const n of known.length ? o.prs : []) {
			const b = gh[n];
			w();
			if (!b || b.body === undefined) {
				w('### #' + n + ' — в поиске не нашёлся');
				continue;
			}
			w('### #' + n + ' ' + b.title + (b.state === 'open' ? '' : b.state === 'merged' ? ' (смёржен)' : ' (закрыт)'));
			w();
			// Описание — как есть, в блоке кода: его заголовки и списки не ломают отчёт
			const fence = '`'.repeat(Math.max(3, ...(b.body.match(/`+/g) || []).map((x) => x.length + 1)));
			w(fence + 'markdown');
			w(b.body.replace(/\r\n/g, '\n').trim() || '(описания нет)');
			w(fence);
		}
	}
	console.log(out.join('\n'));

	const state = { time: new Date().toISOString().replace(/\.\d+Z$/, 'Z'), root, devel, docBranch,
		prs: Object.assign({}, prev.prs || {}), builds: Object.assign({}, prev.builds || {}) };
	for (const n of o.prs) state.prs[n] = { head: pr[n].head, state: pr[n].state, base: pr[n].base };
	if (builds.devel && builds.devel.dir) state.builds[devel] = builds.devel.dir;
	for (const n of live) if (builds[n] && builds[n].dir) state.builds[pr[n].merge.commit || pr[n].head] = builds[n].dir;
	L.saveState(cache, state);
}

main().catch((e) => {
	console.error(e.message || e);
	process.exit(1);
});
