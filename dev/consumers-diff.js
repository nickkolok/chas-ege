#!/usr/bin/env node
'use strict';

/**
 * Проверка «байт в байт» (md/how_to_review_PR.md): одни и те же шаблоны на двух
 * сборках с одним зерном, каждый — отдельным процессом, и разбор отличий.
 *
 * Как пользоваться:
 *   1. Один раз в корне репозитория — пакеты и remote на основной репозиторий:
 *        npm install && npm install --no-save grunt-cli canvas
 *        git remote add upstream https://github.com/nickkolok/chas-ege
 *   2. Заранее решить, у каких шаблонов задания должны измениться (--expect-change).
 *   3. Прогнать шаблоны, которые вызывают изменённую функцию (сборки соберутся сами
 *      или возьмутся из кеша):
 *        node dev/consumers-diff.js --before devel --after 3803 --grep 'arcBetweenSegments\('
 *   4. Первая строка отчёта — итог («байт в байт: 29»), ниже — таблица того, что
 *      изменилось и как (ответы, рисунки, текст, решения, падения). Код возврата 1 — есть
 *      неожиданное. JSON обеих сторон — в каталоге из последней строки.
 *
 * Примеры:
 *
 *   # Потребители функции из devel: сборка devel против сборки PR 3803
 *   node dev/consumers-diff.js --before devel --after 3803 --grep 'arcBetweenSegments(Count)?\('
 *
 *   # То же плюс шаблоны этой функции из всех открытых PR (каждый — в версии своего PR)
 *   node dev/consumers-diff.js --before devel --after 3803 --grep 'arcBetweenSegments\(' --from-prs
 *
 *   # Замена из описания PR: правленые копии шаблонов лежат в /tmp/new по тем же путям
 *   node dev/consumers-diff.js --before devel --after 3804 --after-dir /tmp/new zdn/matege2023p/1/3353.js
 *
 *   # PR меняет и библиотеку, и шаблон: «после» — шаблоны из PR
 *   node dev/consumers-diff.js --before devel --after 3717 --after-src 3717 zdn/matege2023p/2/27210.js
 *
 * Сборки (--before, --after):
 *   devel            сборка upstream/devel
 *   N                PR N, слитый со своей базой (как в dev/review-batch.js; при конфликте — голова PR)
 *   ref              любой коммит, ветка или тег
 *   каталог          готовая сборка: в нём dev/run-node-template.js и lib/chas-uijs.js
 *                    (например, build/ рабочей копии)
 * Сборки по коммитам кешируются по дереву git ($TMPDIR/chas-review, ключ --cache).
 *
 * Шаблоны:
 *   пути             zdn/… через пробел
 *   --grep RE        шаблоны, где встречается RE (git grep -E; ключ можно повторять);
 *                    main.js и fipi.js не берутся
 *   --list FILE      пути из файла, по одному в строке
 *   --from-prs       ещё и шаблоны открытых PR, где есть --grep и которые отличаются от devel,
 *                    каждый в версии своего PR, на обеих сборках
 *   --prs N,M        для --from-prs: только эти PR
 * Откуда берутся сами файлы шаблонов:
 *   --src REF        для обеих сторон (по умолчанию — коммит --before, для каталога — devel)
 *   --after-src REF  для «после» — из другого коммита или PR
 *                    (N — PR, слитый со своей базой, как в сборках: у PR со старой базой
 *                    в голове нет шаблонов, добавленных в devel позже; при конфликте — голова PR).
 *                    Без него «после» гоняет шаблоны из базы и на сборке PR: если PR сам правит
 *                    какой-то из выбранных шаблонов, скрипт предупреждает (stderr и строка с ⚠️
 *                    в отчёте) — иначе «после» показал бы старый шаблон на новой библиотеке
 *   --before-dir DIR, --after-dir DIR
 *                    правленые копии: если в DIR есть файл по тому же пути, берётся он
 *   --fetch-from DIR коммиты --before, --after, --src и --after-src, которых нет в этом репозитории,
 *                    искать в клоне DIR и забирать оттуда (git fetch по хешу, без новых веток).
 *                    Так проверяют правку, закоммиченную в рабочей копии ../sp-N от dev/silentpr.js:
 *                    --before devel --after devel --src upstream/pr/N --after-src HEAD --fetch-from ../sp-N
 *                    HEAD (и HEAD~2 и т. п.) — рабочей копии DIR; ветки слежения (upstream/pr/N, devel) —
 *                    этого репозитория; своя ветка или тег, которые здесь и в DIR — разные коммиты, —
 *                    ошибка с обоими хешами (L.resolveCommit)
 *
 * Прочее:
 *   --iterations N (10), --seed S (1), --jobs N (ядра), --out DIR (каталог JSON и копии отчёта report.md;
 *                    сам прогон — строкой в журнал <кеш>/consumers-runs.jsonl, его читает review-batch.js),
 *   --expect-change RE   пути, у которых задания должны измениться (остальные — неожиданные);
 *                    «ожидали изменений, их нет» — тоже код 1: правка не подействовала;
 *                    без ключа изменений не ждём нигде: любое «изменился» — неожиданное
 *   --allow-change RE    пути, у которых изменения допустимы, но не обязательны
 *                    («изменился (допустимо)»; без изменений — просто «байт в байт»);
 *                    например, правка затрагивает шаблоны лишь при некоторых данных
 *   --no-repeat     не прогонять эталон второй раз (по умолчанию прогоняется:
 *                    шаблон, у которого эталон не повторяется, сравнивать нельзя)
 *   --timeout S      сколько секунд ждать один прогон шаблона (по умолчанию 120): зависший
 *                    шаблон (бесконечный цикл) убивается и считается упавшим («завис»)
 *   --cache DIR      кеш сборок (как у review-batch.js)
 *   --runner build   раннер каждой сборки (по умолчанию обе стороны идут через раннер
 *                    этой рабочей копии: правка самого раннера не выдаётся за изменение заданий)
 *   --before-eval КОД  код в окружении бандла до шаблона, на обеих сторонах (ключ раннера, #3868;
 *                    можно повторять). Режимы печати: --before-eval 'sluchch.onlyIntegers = true'
 *                    или 'sluchch.forceIntegers = true' — правка sl сравнивается в режиме, devel
 *                    против PR, и видно, что стало падать или зависать. Режим — в строке итога
 *
 * У «изменился» в подробностях — что именно изменилось: до трёх самых частых замен слов в тексте
 * задач («Пётра → Петра» ×7) и первый изменившийся ответ. Переименованные метки preference
 * (их видят наборы — nabor.preferences в main.js) — «метки preference ≠ N» и до трёх замен
 * сочетаний: «["curd: число"] → ["curdNumber"]». Если слова отличаются одним символом,
 * рядом — его код: «деcятый → десятый» (U+0063 → U+0441) с виду одинаковы.
 *
 * Задачи те же, а переименованы только метки preference, — отдельный итог «только метки
 * preference»: это не изменение заданий, и кода 1 он сам не даёт. Но наборы ссылаются на метки
 * по имени (window.nabor.preferences['ID'] = ['метка'] в main.js), поэтому main.js «после»
 * (из --after-src или базы; из --after-dir, если он там есть) проверяются: набор со старой,
 * пропавшей меткой — итог «метки preference: наборы со старыми» и код 1.
 *
 * Ошибка в чертеже (поле drawError раннера) считается отдельно: «чертёж стал падать» —
 * неожиданное изменение, даже если картинки совпали.
 *
 * Раннер возвращает 1, если не сгенерировалась хотя бы одна задача; остальные задачи
 * всё равно сравниваются, а в подробностях — «часть задач не сгенерирована» (до, после
 * или и там и там; «стал падать», если только после).
 *
 * Шаблон, которого нет с одной стороны (новый в PR при --after-src или --after-dir, удалённый),
 * не сравнивается: «новый шаблон» (или «новый шаблон падает» — неожиданное) и «шаблона нет после».
 *
 * Каталог --out можно использовать повторно: исходники шаблонов (src) и раннеры (runner)
 * в нём каждый раз создаются заново, JSON перезаписываются.
 *
 * Код возврата 1 — есть неожиданные изменения (без --expect-change и --allow-change — любые), ожидаемых
 * изменений нет, шаблон стал падать (целиком или частью задач), чертёж стал падать, эталон не повторяется
 * или шаблона из списка (пути, --list) нет ни в исходниках, ни в --before-dir/--after-dir — «пути нет»:
 * опечатка в списке не должна пройти молча.
 * Код возврата 2 — скрипт не отработал: ошибка в ключах, сборка не удалась, не выбрано ни одного шаблона.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const L = require('./review-lib.js');

const USAGE = 'Использование: node dev/consumers-diff.js --before СБОРКА --after СБОРКА [пути…] [--grep RE] [--list FILE] [--from-prs [--prs N,M]] ' +
	'[--src REF] [--after-src REF] [--before-dir DIR] [--after-dir DIR] [--fetch-from DIR] [--iterations N] [--seed S] [--jobs N] [--out DIR] [--expect-change RE] [--allow-change RE] [--no-repeat] [--timeout S] [--cache DIR] [--before-eval КОД]';

function parseArgs(argv) {
	const o = { files: [], grep: [], iterations: 10, seed: 1, jobs: os.cpus().length, repeat: true, fromPrs: false, prs: null, runner: 'current', timeout: 120, beforeEval: [] };
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i];
		const value = () => {
			if (argv[i + 1] === undefined) throw new Error('Ключ ' + a + ' требует значения.\n' + USAGE);
			return argv[++i];
		};
		const opt = { '--before': 'before', '--after': 'after', '--src': 'src', '--after-src': 'afterSrc', '--before-dir': 'beforeDir',
			'--after-dir': 'afterDir', '--fetch-from': 'fetchFrom', '--out': 'out', '--cache': 'cache', '--expect-change': 'expect', '--allow-change': 'allow', '--list': 'list' }[a];
		if (opt) o[opt] = value();
		else if (a === '--grep') o.grep.push(value());
		else if (a === '--iterations') o.iterations = parseInt(value(), 10);
		else if (a === '--seed') o.seed = value();
		else if (a === '--jobs') o.jobs = Math.max(1, parseInt(value(), 10) || 1);
		else if (a === '--from-prs') o.fromPrs = true;
		else if (a === '--prs') o.prs = value().split(',').map(Number);
		else if (a === '--no-repeat') o.repeat = false;
		else if (a === '--timeout') o.timeout = Number(value());
		else if (a === '--runner') o.runner = value();
		else if (a === '--before-eval') o.beforeEval.push(value());
		else if (a === '-h' || a === '--help') {
			console.log(USAGE);
			process.exit(0);
		} else if (a.startsWith('--')) throw new Error('Неизвестный ключ ' + a + '.\n' + USAGE);
		else o.files.push(a);
	}
	if (!o.before || !o.after) throw new Error('Нужны --before и --after.\n' + USAGE);
	if (o.fromPrs && !o.grep.length) throw new Error('--from-prs работает вместе с --grep.');
	if (!(o.iterations > 0)) throw new Error('--iterations — целое число больше 0.');
	if (!(o.timeout > 0)) throw new Error('--timeout — число секунд больше 0.');
	if (o.runner !== 'current' && o.runner !== 'build') throw new Error('--runner — current или build.');
	if (o.fetchFrom && !fs.existsSync(path.join(o.fetchFrom, '.git'))) throw new Error('--fetch-from ' + o.fetchFrom + ': не клон git (нет .git).');
	return o;
}

const say = (...a) => console.error(...a);

/** Форма слова при числе: plural(1, 'путь', 'пути', 'путей') → «путь», 3 → «пути», 11 → «путей» */
function plural(n, one, few, many) {
	const d = n % 10;
	const dd = n % 100;
	if (d === 1 && dd !== 11) return one;
	if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return few;
	return many;
}

/**
 * Код в строку Markdown: обратных кавычек вокруг — на одну больше, чем самая длинная их серия
 * внутри, а если код с них начинается или ими кончается — ещё и пробелы (CommonMark).
 * codeSpan('a`b') → «``a`b``», codeSpan('`x`') → «`` `x` ``»
 */
function codeSpan(s) {
	const longest = Math.max(0, ...(s.match(/`+/g) || []).map((run) => run.length));
	const fence = '`'.repeat(longest + 1);
	const pad = /^`|`$/.test(s) ? ' ' : '';
	return fence + pad + s + pad + fence;
}

/** Коммит, который обозначает спецификация (или null для каталога сборки) */
function specCommit(root, U, spec, fetchFrom) {
	if (/^#?\d+$/.test(spec)) {
		const n = Number(spec.replace('#', ''));
		const head = L.prRef(U, n);
		if (!L.gitOk(['rev-parse', '--verify', '--quiet', head], root)) throw new Error('Нет PR ' + n + ' (' + head + ').');
		const base = L.prBase(root, U, n, null);
		const m = L.mergeCommit(root, L.git(['rev-parse', head], root), U + '/' + base);
		if (m.conflict) say('#' + n + ' конфликтует с ' + base + ' (' + m.conflict.join(', ') + '): беру голову PR как есть');
		return { commit: m.conflict ? L.git(['rev-parse', head], root) : m.commit, head: L.git(['rev-parse', head], root) };
	}
	const ref = spec === 'devel' ? U + '/devel' : spec;
	const c = L.resolveCommit(root, ref, fetchFrom);
	if (!c) {
		throw new Error('Не понимаю сборку «' + spec + '»: не каталог сборки, не номер PR и не коммит' +
			(fetchFrom ? ' — ни здесь, ни в ' + fetchFrom + '.' : '. Коммит из другого клона (рабочей копии ../sp-N от silentpr.js) — с --fetch-from ../sp-N.'));
	}
	if (fetchFrom && c !== L.resolveCommit(root, ref)) say(spec + ': коммит ' + c.slice(0, 9) + ' — из ' + fetchFrom);
	return { commit: c, head: c };
}

async function resolveBuild(root, U, spec, cache, fetchFrom) {
	const asDir = path.resolve(spec);
	if (fs.existsSync(path.join(asDir, 'dev', 'run-node-template.js'))) return { dir: asDir, commit: null, head: null };
	const c = specCommit(root, U, spec, fetchFrom);
	const b = await L.buildCommit(root, c.commit, { cache });
	if (!b.dir) throw new Error('Сборка «' + spec + '» не удалась: ' + b.error);
	say('сборка ' + spec + ': ' + (b.cached ? 'из кеша' : 'собрана') + ' — ' + b.dir);
	return { dir: b.dir, commit: c.commit, head: c.head };
}

/** Содержимое файла в коммите; симлинк (режим 120000) разворачивается до файла */
function showResolved(root, ref, file, depth = 0) {
	const entry = L.git(['ls-tree', ref, '--', file], root);
	if (!entry) return null;
	if (entry.startsWith('120000') && depth < 10) {
		const target = L.git(['show', ref + ':' + file], root);
		return showResolved(root, ref, path.posix.normalize(path.posix.join(path.posix.dirname(file), target)), depth + 1);
	}
	return L.git(['show', ref + ':' + file], root) + '\n';
}

function materialize(root, ref, files, dir) {
	for (const f of files) {
		const dest = path.join(dir, f);
		if (fs.existsSync(dest)) continue;
		const text = showResolved(root, ref, f);
		if (text === null) continue;
		fs.mkdirSync(path.dirname(dest), { recursive: true });
		fs.writeFileSync(dest, text);
	}
}

function grepFiles(root, ref, res) {
	const out = [];
	for (const re of res) {
		let r = '';
		try {
			r = L.git(['grep', '-l', '-E', re, ref, '--', 'zdn'], root);
		} catch (e) { /* ничего не найдено */ }
		r.split('\n').filter(Boolean).forEach((l) => out.push(l.slice(ref.length + 1)));
	}
	return [...new Set(out)].filter((f) => f.endsWith('.js') && !/\/(main|fipi)\.js$/.test(f)).sort();
}

/** Открытые PR по поиску GitHub (без авторизации); null, если gh недоступен */
function openPulls() {
	const found = L.searchOpenPulls();
	if (!found) return null;
	// Поиск отдаёт не больше 1000 результатов: по неполной выдаче открытый PR можно потерять
	if (!found.complete) {
		say('открытых PR больше, чем отдаёт поиск: беру все несмёрженные головы PR');
		return null;
	}
	return new Set(found.open.keys());
}

/**
 * Раннер для сборки: свой (build/dev) или раннер этой рабочей копии с бандлом сборки —
 * копия в <out>/runner/<side>/dev, lib — ссылка на lib сборки, node_modules — уровнем выше
 */
function prepareRunner(root, build, side, o, out) {
	if (o.runner === 'build') return path.join(build.dir, 'dev', 'run-node-template.js');
	const dir = path.join(out, 'runner', side);
	fs.mkdirSync(path.join(dir, 'dev'), { recursive: true });
	fs.copyFileSync(path.join(root, 'dev', 'run-node-template.js'), path.join(dir, 'dev', 'run-node-template.js'));
	const links = [[path.join(dir, 'lib'), path.join(build.dir, 'lib')], [path.join(out, 'runner', 'node_modules'), L.nodeModules(root)]];
	// Ссылки ставятся заново: в повторно используемом --out старая ссылка вела бы
	// на бандл прошлой сборки
	for (const [link, target] of links) {
		fs.rmSync(link, { force: true });
		fs.symlinkSync(target, link);
	}
	return path.join(dir, 'dev', 'run-node-template.js');
}

async function runTemplate(build, cwd, file, o, outFile) {
	const r = await L.run('node', [build.runner, '--filepath', file,
		'--iterations', String(o.iterations), '--seed', String(o.seed), '--json', '--quiet']
		.concat(...o.beforeEval.map((code) => ['--before-eval', code])), { cwd, timeout: o.timeout * 1000 });
	// Зависший шаблон убит: вывода нет, это падение с причиной «завис»
	if (r.timedOut) {
		fs.mkdirSync(path.dirname(outFile), { recursive: true });
		fs.writeFileSync(outFile, '');
		return { code: null, tasks: null, text: null, error: 'завис: нет ответа за ' + o.timeout + ' с' };
	}
	let tasks = null;
	try {
		tasks = JSON.parse(r.stdout);
	} catch (e) { /* нет JSON */ }
	fs.mkdirSync(path.dirname(outFile), { recursive: true });
	fs.writeFileSync(outFile, tasks ? JSON.stringify(tasks) : '');
	// Раннер пишет «[путь] Ошибка …», а при retryWhileError — ещё «Detailed stats»: «сообщение : сколько раз»
	const lines = r.out.split('\n');
	const head = (lines.find((l) => l.startsWith('[' + file + ']')) || '').slice(file.length + 3);
	const stats = lines.map((l) => /^(.*\S) : (\d+)$/.exec(l)).filter(Boolean).sort((x, y) => y[2] - x[2]);
	const error = ((stats.length ? stats[0][1] + ' (' + stats[0][2] + '×); ' : '') + head).trim().slice(0, 200);
	return { code: r.code, tasks, text: tasks ? JSON.stringify(tasks) : null, error };
}

/** Код символа: U+0441 */
const codePoint = (ch) => 'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');

/**
 * Что изменилось в тексте задач: до трёх самых частых замен слов «было → стало» (×сколько раз).
 * Текст — без тегов (формулы и картинки не в счёт); слова сравниваются по местам, если их число
 * не изменилось, иначе — первое место, где тексты расходятся (по три слова контекста).
 */
function wordChanges(a, b) {
	const words = (t) => t.txt.replace(/<img[^>]*>/g, ' ').replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean);
	const seen = new Map();
	const add = (k) => seen.set(k, (seen.get(k) || 0) + 1);
	for (let i = 0; i < Math.min(a.length, b.length); i++) {
		const wa = words(a[i]);
		const wb = words(b[i]);
		if (wa.length === wb.length) {
			for (let j = 0; j < wa.length; j++) {
				if (wa[j] === wb[j]) continue;
				let note = '';
				if ([...wa[j]].length === [...wb[j]].length) {
					const ca = [...wa[j]];
					const cb = [...wb[j]];
					const diff = ca.map((c, k) => k).filter((k) => ca[k] !== cb[k]);
					if (diff.length === 1) note = ' (' + codePoint(ca[diff[0]]) + ' → ' + codePoint(cb[diff[0]]) + ')';
				}
				add('«' + wa[j] + ' → ' + wb[j] + '»' + note);
			}
		} else {
			let j = 0;
			while (j < wa.length && wa[j] === wb[j]) j++;
			add('«…' + wa.slice(j, j + 3).join(' ') + '…» → «…' + wb.slice(j, j + 3).join(' ') + '…»');
		}
	}
	return [...seen].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k, n]) => k + (n > 1 ? ' ×' + n : ''));
}

/**
 * Как переименованы метки preference: до трёх разных замен сочетаний «до → после» по задачам
 * с одним номером. Сочетание — из подписи раннера («Combination 2/5 [["curdNumber"]], Example 1/20»),
 * без него — список меток из поля preference.
 */
function preferenceChanges(a, b) {
	const combo = (t) => (/\[(\[.*\])\]/.exec(t.label || '') || [])[1] || JSON.stringify(t.preference || []);
	const seen = new Map();
	for (let i = 0; i < Math.min(a.length, b.length); i++) {
		const ca = combo(a[i]);
		const cb = combo(b[i]);
		if (ca !== cb) seen.set(ca + ' → ' + cb, (seen.get(ca + ' → ' + cb) || 0) + 1);
	}
	return [...seen].slice(0, 3).map(([k, n]) => k.length > 160 ? k.slice(0, 160) + '…' : k);
}

/**
 * Задачи те же, отличаются только метки preference: у каждой пары задач совпадает всё,
 * кроме поля preference и сочетания в подписи раннера («Combination 2/5 [["curdNumber"]], …»).
 */
function onlyPreferenceLabels(a, b) {
	if (!a.length || a.length !== b.length) return false;
	const rest = (t) => JSON.stringify(Object.assign({}, t, { preference: null, label: String(t.label || '').replace(/\[\[.*\]\]/, '[[…]]') }));
	const pref = (t) => JSON.stringify([t.label, t.preference]);
	return a.every((t, i) => rest(t) === rest(b[i])) && a.some((t, i) => pref(t) !== pref(b[i]));
}

/** Метки preference, которые есть в задачах a и пропали в задачах b (переименованы или убраны) */
function droppedLabels(a, b) {
	const labels = (ts) => new Set(ts.flatMap((t) => [].concat(...(t.preference || []).map((p) => [].concat(p)))));
	const after = labels(b);
	return [...labels(a)].filter((l) => !after.has(l));
}

/**
 * Строки в кавычках внутри литерала массива, который начинается в text с позиции from (`[`):
 * до парной `]`, с вложенными массивами, через переводы строк; скобки внутри строк
 * и комментариев не считаются, комментарии пропускаются.
 * @returns {string[]|null} содержимое строк по порядку; null — парной `]` нет
 */
function arrayStrings(text, from) {
	const strings = [];
	let depth = 0;
	for (let i = from; i < text.length; i++) {
		const c = text[i];
		if (c === '/' && text[i + 1] === '/') {
			const eol = text.indexOf('\n', i);
			if (eol < 0) return null;
			i = eol;
		} else if (c === '/' && text[i + 1] === '*') {
			const end = text.indexOf('*/', i + 2);
			if (end < 0) return null;
			i = end + 1;
		} else if (c === '\'' || c === '"' || c === '`') {
			let s = '';
			for (i++; i < text.length && text[i] !== c; i++) {
				if (text[i] === '\\') i++;
				s += text[i];
			}
			if (i >= text.length) return null;
			strings.push(s);
		} else if (c === '[') {
			depth++;
		} else if (c === ']' && --depth === 0) {
			return strings;
		}
	}
	return null;
}

/**
 * Наборы со старыми метками: присваивания «window.nabor.preferences['ID'] = [...]» шаблона ID,
 * где встречается метка из dropped. Массив может быть вложенным и занимать несколько строк.
 * @param {{file: string, text: string}[]} mains - main.js «после»
 * @param {string} id - номер шаблона (имя файла без .js)
 * @param {string[]} dropped - пропавшие метки
 * @returns {string[]} «путь: метка, метка»
 */
function staleSets(mains, id, dropped) {
	const re = new RegExp('nabor\\.preferences\\[\\s*([\'"]?)' + id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\1\\s*\\]\\s*=\\s*\\[', 'g');
	const found = [];
	for (const { file, text } of mains) {
		re.lastIndex = 0;
		let m;
		while ((m = re.exec(text))) {
			const used = (arrayStrings(text, re.lastIndex - 1) || []).filter((l) => dropped.includes(l));
			if (used.length) found.push(file + ': ' + used.join(', '));
		}
	}
	return found;
}

/** Все main.js под zdn/ каталога dir (правленая копия --after-dir), пути — относительно dir */
function mainFilesIn(dir) {
	const out = [];
	const walk = (rel) => {
		for (const ent of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
			const r = path.join(rel, ent.name);
			if (ent.isDirectory()) walk(r);
			else if (ent.name === 'main.js') out.push(r.split(path.sep).join('/'));
		}
	};
	if (fs.existsSync(path.join(dir, 'zdn'))) walk('zdn');
	return out;
}

/**
 * main.js «после», где упомянут шаблон id: из ref (дерево «после»), а из afterDir — если файл есть
 * там (правленая копия важнее; main.js, которого в ref нет, тоже берётся)
 */
function setsAfter(root, ref, afterDir, id) {
	const fromRef = L.gitOk(['grep', '-q', '-F', 'nabor.preferences', ref, '--', 'zdn/*main.js'], root)
		? L.git(['grep', '-l', '-F', 'nabor.preferences', ref, '--', 'zdn/*main.js'], root).split('\n').filter(Boolean)
			.map((h) => h.slice(ref.length + 1))
		: [];
	const fromDir = afterDir ? mainFilesIn(afterDir) : [];
	return [...new Set(fromRef.concat(fromDir))].map((file) => {
		const local = afterDir && path.join(afterDir, file);
		return { file, text: local && fs.existsSync(local) ? fs.readFileSync(local, 'utf8') : L.git(['show', ref + ':' + file], root) };
	}).filter((m) => m.text.includes('nabor.preferences') && m.text.includes(id));
}

function describe(a, b) {
	const img = (t) => (t.txt.match(/<img[^>]*>/g) || []).join();
	const txt = (t) => t.txt.replace(/<img[^>]*>/g, '');
	const pref = (t) => JSON.stringify([t.label, t.preference]);
	const d = { ver: 0, img: 0, txt: 0, rsh: 0, pref: 0 };
	const n = Math.min(a.length, b.length);
	for (let i = 0; i < n; i++) {
		if (JSON.stringify(a[i].ver) !== JSON.stringify(b[i].ver)) d.ver++;
		if (img(a[i]) !== img(b[i])) d.img++;
		if (txt(a[i]) !== txt(b[i])) d.txt++;
		if (a[i].rsh !== b[i].rsh) d.rsh++;
		if (pref(a[i]) !== pref(b[i])) d.pref++;
	}
	const parts = [];
	if (a.length !== b.length) parts.push('задач ' + a.length + ' → ' + b.length);
	parts.push('ответ ≠ ' + d.ver, 'рисунок ≠ ' + d.img, 'текст ≠ ' + d.txt, 'решение ≠ ' + d.rsh + ' из ' + n);
	// Метки preference видят генератор и наборы (nabor.preferences в main.js): переименование —
	// тоже изменение, а без этой строки «изменился» стоял бы при нулях во всех столбцах
	if (d.pref) parts.push('метки preference ≠ ' + d.pref);
	let s = parts.join(', ');
	if (d.pref) s += '; метки: ' + preferenceChanges(a, b).join(', ');
	if (d.txt) s += '; текст: ' + wordChanges(a, b).join(', ');
	const firstVer = [...Array(n).keys()].find((i) => JSON.stringify(a[i].ver) !== JSON.stringify(b[i].ver));
	if (firstVer !== undefined) {
		const v = (x) => JSON.stringify(x).slice(0, 60);
		s += '; ответ (' + a[firstVer].label + '): ' + v(a[firstVer].ver) + ' → ' + v(b[firstVer].ver);
	}
	return s;
}

async function main() {
	const o = parseArgs(process.argv.slice(2));
	const root = L.repoRoot();
	const U = L.upstreamRemote(root);
	const cache = L.cacheDir(o.cache);
	const out = path.resolve(o.out || fs.mkdtempSync(path.join(os.tmpdir(), 'consumers-diff-')));
	fs.mkdirSync(out, { recursive: true });
	// Повторный --out: исходники шаблонов и раннеры прошлого запуска не берутся
	// (materialize не перезаписывает уже лежащий файл)
	for (const d of ['src', 'runner']) fs.rmSync(path.join(out, d), { recursive: true, force: true });

	const before = await resolveBuild(root, U, o.before, cache, o.fetchFrom);
	const after = await resolveBuild(root, U, o.after, cache, o.fetchFrom);
	before.runner = prepareRunner(root, before, 'before', o, out);
	after.runner = prepareRunner(root, after, 'after', o, out);
	// Раннер старше #3868 --before-eval не знает и принимает код за путь к шаблону: все шаблоны
	// «падали бы и до, и после». С --runner build такой раннер может достаться сборке
	if (o.beforeEval.length) {
		for (const b of [before, after]) {
			if (!fs.readFileSync(b.runner, 'utf8').includes('--before-eval')) {
				throw new Error('Раннер ' + b.runner + ' не знает --before-eval (он появился в #3868): ' +
					'запустите без --runner build или соберите сторону поновее.');
			}
		}
	}
	// Шаблоны PR — из PR, слитого с базой (commit), а не из головы: у PR со старой базой
	// в голове нет шаблонов, добавленных в devel позже, и они «стали бы падать»
	const srcRef = o.src ? specCommit(root, U, o.src, o.fetchFrom).commit : before.commit || L.git(['rev-parse', U + '/devel'], root);
	const afterSrcRef = o.afterSrc ? specCommit(root, U, o.afterSrc, o.fetchFrom).commit : srcRef;

	// Список: {file, label, src: {before: cwd, after: cwd}}
	let files = o.files.slice();
	if (o.list) files = files.concat(fs.readFileSync(o.list, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean));
	files = files.concat(grepFiles(root, srcRef, o.grep));
	files = [...new Set(files.map((f) => f.replace(/^\.\//, '')))];
	const srcDir = (key) => path.join(out, 'src', key);
	materialize(root, srcRef, files, srcDir('base'));
	if (afterSrcRef !== srcRef) materialize(root, afterSrcRef, files, srcDir('after'));
	const pick = (dir, f, fallback) => (dir && fs.existsSync(path.join(dir, f)) ? path.resolve(dir) : fallback);
	// Шаблон может лежать только в правленых копиях (например, из открытого PR): берём и его
	const known = (f) => [srcDir('base'), srcDir('after'), o.beforeDir, o.afterDir].some((dir) => dir && fs.existsSync(path.join(dir, f)));
	const items = files.filter(known).map((f) => ({
		file: f, label: f,
		before: pick(o.beforeDir, f, srcDir('base')),
		after: pick(o.afterDir, f, afterSrcRef !== srcRef ? srcDir('after') : srcDir('base')),
	}));
	// Пути, которых нет нигде (опечатка в --list, шаблон удалён), — в отчёт и в код возврата
	const lost = files.filter((f) => !known(f));
	if (lost.length) say('нет в ' + srcRef.slice(0, 9) + ' и в правленых копиях — пропускаю ' + lost.length + ' ' + plural(lost.length, 'путь', 'пути', 'путей') + ': ' + lost.join(', '));
	// Шаблоны по умолчанию — из базы и для «после». Если сборка «после» — PR, который сам правит
	// часть этих шаблонов, без --after-src «после» гоняет старый шаблон на новой библиотеке
	// и показывает поломку, которую PR как раз чинит (514110 в #3847: «18 человек сдал»)
	// Меняет ли PR шаблон, смотрится от сборки «до», а не от srcRef: с --src шаблоны берутся
	// из третьего коммита (например, из открытого PR с новым шаблоном), и сравнение с ним
	// показало бы «PR меняет шаблон», которого PR не трогает (--after 3885 --src 1047, ревью 01.12.2026)
	const changeBase = before.commit || srcRef;
	const staleAfter = !o.afterSrc && after.commit && after.commit !== changeBase
		? items.filter((it) => !o.afterDir || !fs.existsSync(path.join(o.afterDir, it.file)))
			.map((it) => it.file).filter((f) => showResolved(root, changeBase, f) !== showResolved(root, after.commit, f))
		: [];
	if (staleAfter.length) {
		say('⚠️  ' + o.after + ' меняет ' + staleAfter.length + ' ' + plural(staleAfter.length, 'шаблон', 'шаблона', 'шаблонов') +
			' из списка, а «после» берёт ' + (staleAfter.length === 1 ? 'его' : 'их') + ' из базы: ' + staleAfter.join(', ') + '. Шаблоны из PR — --after-src ' + o.after);
	}

	if (o.fromPrs) {
		const open = openPulls();
		if (!open) say('списка открытых PR нет: беру все несмёрженные головы PR, в том числе закрытые');
		const devel = U + '/devel';
		const refs = L.git(['for-each-ref', '--format=%(refname:short)', 'refs/remotes/' + U + '/pr/'], root).split('\n').filter(Boolean)
			.filter((r) => {
				const n = Number(r.split('/').pop());
				return (!o.prs || o.prs.includes(n)) && (!open || open.has(n));
			});
		say('шаблоны из ' + refs.length + ' PR …');
		for (const ref of refs) {
			if (L.gitOk(['merge-base', '--is-ancestor', ref, devel], root)) continue;
			const n = ref.split('/').pop();
			const changed = new Set(L.git(['diff', '--name-only', devel + '...' + ref, '--', 'zdn'], root).split('\n').filter(Boolean));
			const prFiles = grepFiles(root, ref, o.grep).filter((f) => changed.has(f));
			if (!prFiles.length) continue;
			materialize(root, ref, prFiles, srcDir('pr-' + n));
			prFiles.forEach((f) => items.push({ file: f, label: '#' + n + ' ' + f, before: srcDir('pr-' + n), after: srcDir('pr-' + n) }));
		}
	}
	if (!items.length) throw new Error('Не выбрано ни одного шаблона' + (lost.length ? ' (нет: ' + lost.join(', ') + ')' : '') + '.');

	say('шаблонов: ' + items.length + ', по ' + o.iterations + ' задач, зерно ' + o.seed + ', потоков ' + o.jobs + ' …');
	const results = await L.pool(items, o.jobs, async (it, i) => {
		const name = String(i).padStart(4, '0') + '_' + it.file.replace(/\//g, '_');
		// Шаблона может не быть с одной стороны: новый в PR (--after-src, --after-dir) или удалённый.
		// Такую сторону не запускаем: каталога для неё нет, а «падает» было бы неправдой
		const absent = { code: null, tasks: null, text: null, error: '' };
		const hasB = fs.existsSync(path.join(it.before, it.file));
		const hasA = fs.existsSync(path.join(it.after, it.file));
		const b1 = hasB ? await runTemplate(before, it.before, it.file, o, path.join(out, 'before', name + '.json')) : absent;
		const b2 = hasB && o.repeat ? await runTemplate(before, it.before, it.file, o, path.join(out, 'before2', name + '.json')) : b1;
		const a = hasA ? await runTemplate(after, it.after, it.file, o, path.join(out, 'after', name + '.json')) : absent;
		return { it, b1, b2, a, hasB, hasA };
	});

	const expect = o.expect ? new RegExp(o.expect) : null;
	const allow = o.allow ? new RegExp(o.allow) : null;
	const rows = [];
	const count = {};
	let bad = 0;
	for (const { it, b1, b2, a, hasB, hasA } of results) {
		let kind;
		let note = '';
		if (!hasB || !hasA) {
			// Сравнивать не с чем: только итог единственной стороны. Новый шаблон, который падает
			// (целиком, частью задач или чертежом), — неожиданное
			const r = hasA ? a : b1;
			const ok = r.tasks && r.tasks.length;
			const drawn = ok ? r.tasks.filter((t) => t.drawError !== undefined) : [];
			kind = hasA ? 'новый шаблон' : 'шаблона нет после';
			if (!ok) note = 'падает: ' + r.error;
			else if (r.code !== 0) note = 'часть задач не сгенерирована: ' + r.error;
			if (drawn.length) note = (note ? note + '; ' : '') + 'чертёж падает: ' + drawn[0].drawError + ' (' + drawn.length + ' из ' + r.tasks.length + ')';
			if (hasA && note) {
				kind = 'новый шаблон падает';
				bad++;
			}
			count[kind] = (count[kind] || 0) + 1;
			rows.push('| ' + it.label + ' | ' + kind + ' | ' + note.replace(/\|/g, '\\|') + ' |');
			continue;
		}
		// Раннер возвращает 1, если упала хотя бы одна генерация, но остальные задачи
		// он выдаёт: их сравниваем, а «часть не сгенерирована» — отдельной пометкой
		const failB = !(b1.tasks && b1.tasks.length);
		const failA = !(a.tasks && a.tasks.length);
		const partB = !failB && b1.code !== 0;
		const partA = !failA && a.code !== 0;
		if (failB && failA) {
			kind = 'падает и до, и после';
			note = a.error;
		} else if (failA) {
			kind = 'стал падать';
			note = a.error;
		} else if (failB) {
			kind = 'перестал падать';
			note = b1.error;
		} else if (b1.text !== b2.text) {
			kind = 'эталон не повторяется';
		} else if (b1.text === a.text) {
			kind = 'байт в байт';
		} else if (onlyPreferenceLabels(b1.tasks, a.tasks)) {
			kind = 'только метки preference';
			note = describe(b1.tasks, a.tasks);
			const stale = staleSets(setsAfter(root, afterSrcRef, o.afterDir, path.basename(it.file, '.js')),
				path.basename(it.file, '.js'), droppedLabels(b1.tasks, a.tasks));
			if (stale.length) {
				kind = 'метки preference: наборы со старыми';
				note += '; наборы со старыми метками — ' + stale.join('; ');
			}
		} else {
			kind = 'изменился';
			note = describe(b1.tasks, a.tasks);
		}
		if (partA && !partB) {
			kind = 'стал падать';
			note = 'часть задач не сгенерирована: ' + a.error + (note ? '; ' + note : '');
		} else if (partA && partB) {
			note = (note ? note + '; ' : '') + 'часть задач не сгенерирована и до, и после: ' + a.error;
		} else if (partB) {
			note = (note ? note + '; ' : '') + 'до часть задач не генерировалась: ' + b1.error;
		}
		// Ошибки в чертеже (поле drawError): задача сгенерирована, но рисунок недорисован
		const drawErrors = (r) => (r.tasks || []).filter((t) => t.drawError !== undefined);
		const dB = failB ? [] : drawErrors(b1);
		const dA = failA ? [] : drawErrors(a);
		const drawNote = (d, r) => d[0].drawError + ' (' + d.length + ' из ' + r.tasks.length + ')';
		if (dA.length && !dB.length) {
			kind = 'чертёж стал падать';
			note = drawNote(dA, a) + (note ? '; ' + note : '');
		} else if (dA.length && dB.length) {
			note = 'чертёж падает и до, и после: до — ' + drawNote(dB, b1) + ', после — ' + drawNote(dA, a) + (note ? '; ' + note : '');
			if (kind === 'байт в байт') kind = 'байт в байт, но чертёж падает';
		} else if (dB.length) {
			note = 'чертёж перестал падать: было ' + drawNote(dB, b1) + (note ? '; ' + note : '');
		}
		const expected = expect && expect.test(it.file);
		const allowed = !expected && allow && allow.test(it.file);
		if (kind === 'изменился' && allowed) kind = 'изменился (допустимо)';
		if (kind === 'изменился' && (expect || allow) && !expected) kind = 'изменился неожиданно';
		if (kind === 'байт в байт' && expected) kind = 'ожидали изменений, их нет';
		// Без --expect-change и --allow-change изменений не ждём нигде: любое изменение — неожиданное
		const unexpected = ['стал падать', 'изменился неожиданно', 'чертёж стал падать', 'эталон не повторяется',
			'ожидали изменений, их нет', 'метки preference: наборы со старыми'];
		if (unexpected.includes(kind) || (kind === 'изменился' && !expect)) bad++;
		count[kind] = (count[kind] || 0) + 1;
		if (kind !== 'байт в байт' || note) rows.push('| ' + it.label + ' | ' + kind + ' | ' + note.replace(/\|/g, '\\|') + ' |');
	}

	for (const f of lost) {
		count['пути нет'] = (count['пути нет'] || 0) + 1;
		bad++;
		rows.push('| ' + f + ' | пути нет | ни в ' + srcRef.slice(0, 9) + (afterSrcRef !== srcRef ? ', ни в ' + afterSrcRef.slice(0, 9) : '') +
			', ни в --before-dir/--after-dir |');
	}

	const lines = [];
	lines.push('**' + o.before + ' → ' + o.after + '**: шаблонов ' + results.length + ', по ' + o.iterations + ' задач, зерно ' + o.seed +
		(o.beforeEval.length ? ', --before-eval ' + o.beforeEval.map(codeSpan).join(' ') : '') + '. ' +
		Object.entries(count).map(([k, v]) => k + ': ' + v).join('; ') + '.');
	if (staleAfter.length) {
		const one = staleAfter.length === 1;
		lines.push('', '⚠️ ' + o.after + ' меняет и ' + (one ? 'шаблон ' : 'шаблоны ') +
			staleAfter.map((f) => '`' + f + '`').join(', ') + ', а «после» здесь — ' + (one ? 'его версия' : 'их версии') +
			' из базы. Как будет после мержа — с `--after-src ' + o.after + '`.');
	}
	if (rows.length) {
		lines.push('', '| шаблон | итог | подробности |', '|---|---|---|');
		lines.push(...rows);
	}
	lines.push('', 'JSON: `' + out + '` (before, before2, after; исходники шаблонов — src; этот отчёт — report.md).');
	// Отчёт — и в каталог --out, а прогон — в журнал кеша: review-batch.js покажет его у сборки PR
	// (по дереву git сборки «после»), так что номер PR ведёт к JSON прогона
	fs.writeFileSync(path.join(out, 'report.md'), lines.join('\n') + '\n');
	const tree = (b) => (L.readMeta(b.dir) || {}).tree || null;
	try {
		L.recordConsumersRun(cache, {
			time: new Date().toISOString().replace(/\.\d+Z$/, 'Z'), before: o.before, after: o.after,
			beforeTree: tree(before), afterTree: tree(after), beforeEval: o.beforeEval || [],
			iterations: o.iterations, out, summary: lines[0],
		});
	} catch (e) {
		say('журнал прогонов не записан: ' + (e.message || e));
	}
	console.log(lines.join('\n'));
	process.exit(bad ? 1 : 0);
}

// Запуск — только как скрипт: тесты (test/consumers-diff/) подключают его ради describe
if (require.main === module) {
	main().catch((e) => {
		console.error(e.message || e);
		process.exit(2);
	});
}

module.exports = { describe, preferenceChanges, onlyPreferenceLabels, droppedLabels, arrayStrings, staleSets };
