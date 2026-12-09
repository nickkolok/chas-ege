'use strict';

/**
 * Общие функции скриптов ревью (dev/review-batch.js, dev/consumers-diff.js):
 * git, поиск upstream, сведения о PR, сборка коммита с кешем по дереву.
 * Сам по себе не запускается.
 *
 * Сборка кешируется по хешу дерева (git tree), а не по коммиту: одно и то же
 * содержимое собирается один раз, сколько бы коммитов на него ни указывало.
 * Пока devel стоит на месте, повторный запуск ничего не пересобирает; когда devel
 * уходит вперёд, пересобираются только слияния PR с новым devel.
 */

const { execFileSync, spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const UPSTREAM_REPO = 'nickkolok/chas-ege';
// Форки, где ищутся ветки PR и чужие silentpr (дополняются авторами PR и ключом --forks)
const KNOWN_FORKS = ['chas-ege-selena', 'chas-ege-ulyana', 'chas-ege-ellariya', 'kira-dry-everywhere', 'chas-ege-vega',
	'sugarhedgehog', 'kalendar2', 'zer00player'];
const DOC_BRANCH = 'md-qwen-repo-structure';
// Бандл без chas-lib весит около 2,3 МБ, полный — больше 6 МБ (md/how_to_review_PR.md)
const MIN_BUNDLE_SIZE = 5e6;

function git(args, cwd) {
	return execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function gitOk(args, cwd) {
	try {
		git(args, cwd);
		return true;
	} catch (e) {
		return false;
	}
}

/**
 * Полный хеш коммита по имени (хеш, в том числе короткий, ветка, тег, `HEAD~1`) — из репозитория root.
 * С fetchFrom — каталогом другого клона, например рабочей копии `../sp-N` от dev/silentpr.js, —
 * имя разбирается и там, и там:
 *  - есть только в одном — оттуда;
 *  - в обоих один и тот же коммит — он;
 *  - `HEAD` и выражения от него (`HEAD~2`, `@`) — из клона: ради него fetchFrom и задан;
 *  - ветка слежения (`upstream/pr/N`, `upstream/devel`) — из root: её скачивают из сети туда,
 *    а в клоне — копия на момент его создания;
 *  - остальное (своя ветка, тег) с разными коммитами — ошибка с обоими хешами: молча выбрать
 *    нельзя (ветка sp-N может быть и в root — от старой рабочей копии).
 * Коммит из клона забирается в root (`git fetch` по хешу, без новых веток: только объекты
 * и FETCH_HEAD): коммиты, сделанные в клоне, в root не видны, пока их не забрать.
 * Нет ни там, ни там — null.
 */
function resolveCommit(root, spec, fetchFrom) {
	const verify = ['rev-parse', '--verify', '--quiet', spec + '^{commit}'];
	const here = gitOk(verify, root) ? git(verify, root) : null;
	const there = fetchFrom && gitOk(verify, fetchFrom) ? git(verify, fetchFrom) : null;
	if (!there || there === here) return here;
	if (here && !/^(HEAD|@)($|[~^@{])/.test(spec)) {
		const name = spec.split(/[~^@]/)[0];
		const full = gitOk(['rev-parse', '--symbolic-full-name', name], root) ? git(['rev-parse', '--symbolic-full-name', name], root) : '';
		if (full.startsWith('refs/remotes/')) return here;
		throw new Error('«' + spec + '» — разные коммиты: здесь ' + here.slice(0, 9) + ', в ' + fetchFrom + ' — ' + there.slice(0, 9) +
			'. Укажите хеш нужного (или HEAD — для рабочей копии).');
	}
	if (!gitOk(['cat-file', '-e', there + '^{commit}'], root)) git(['fetch', '--no-tags', '--quiet', path.resolve(fetchFrom), there], root);
	return there;
}

/**
 * Запуск процесса без блокировки: {code, out, stdout, timedOut}; out — stdout и stderr вместе
 * (и в файл log, если задан). timeout — миллисекунды: процесс, не закончившийся за это время
 * (например, шаблон с бесконечным циклом), убивается, а timedOut = true.
 * Процесс, который не удалось запустить (нет каталога cwd, нет программы), — code null
 * и сообщение об ошибке в out, а не исключение: остальные прогоны пула продолжаются.
 */
function run(cmd, args, { cwd, log, env, timeout } = {}) {
	return new Promise((resolve) => {
		const child = spawn(cmd, args, { cwd, env: env || process.env, stdio: ['ignore', 'pipe', 'pipe'] });
		const chunks = [];
		const stdout = [];
		const sink = log ? fs.createWriteStream(log) : null;
		const take = (d) => {
			chunks.push(d);
			if (sink) sink.write(d);
		};
		child.stdout.on('data', (d) => {
			stdout.push(d);
			take(d);
		});
		child.stderr.on('data', take);
		let timedOut = false;
		let finished = false;
		const timer = timeout ? setTimeout(() => {
			timedOut = true;
			child.kill('SIGKILL');
		}, timeout) : null;
		const finish = (code, extra) => {
			if (finished) return;
			finished = true;
			if (timer) clearTimeout(timer);
			if (extra) take(Buffer.from(extra));
			if (sink) sink.end();
			resolve({ code, timedOut, out: Buffer.concat(chunks).toString('utf8'), stdout: Buffer.concat(stdout).toString('utf8') });
		};
		// Без обработчика 'error' неудачный запуск (spawn … ENOENT) ронял весь скрипт
		child.on('error', (e) => finish(null, 'Не удалось запустить ' + cmd + (cwd ? ' в ' + cwd : '') + ': ' + e.message + '\n'));
		child.on('close', (code) => finish(code));
	});
}

/** Выполнить fn над элементами не более чем в jobs потоков; результаты — в порядке items */
async function pool(items, jobs, fn) {
	const results = new Array(items.length);
	let next = 0;
	const worker = async () => {
		while (next < items.length) {
			const i = next++;
			results[i] = await fn(items[i], i);
		}
	};
	await Promise.all(Array.from({ length: Math.max(1, Math.min(jobs, items.length)) }, worker));
	return results;
}

function repoRoot() {
	return git(['rev-parse', '--show-toplevel']);
}

/** Имя remote основного репозитория (по URL); если его нет — ошибка с готовой командой */
function upstreamRemote(root) {
	const remotes = git(['remote', '-v'], root).split('\n')
		.map((line) => line.split(/\s+/))
		.filter((p) => p[1] && new RegExp('github\\.com[:/]' + UPSTREAM_REPO + '(\\.git)?/?$', 'i').test(p[1]));
	if (!remotes.length) {
		throw new Error('Нет remote с ' + UPSTREAM_REPO + '. Добавьте:\n  git remote add upstream https://github.com/' + UPSTREAM_REPO);
	}
	return remotes[0][0];
}

/** Головы всех PR (refs/remotes/<U>/pr/N), devel и ветка документации — одним fetch */
function fetchAll(root, U) {
	git(['fetch', '--quiet', '--no-tags', U,
		'+refs/heads/devel:refs/remotes/' + U + '/devel',
		'+refs/heads/' + DOC_BRANCH + ':refs/remotes/' + U + '/' + DOC_BRANCH,
		'+refs/pull/*/head:refs/remotes/' + U + '/pr/*'], root);
}

function prRef(U, n) {
	return U + '/pr/' + n;
}

/**
 * Сведения о PR с GitHub. Сначала REST (repos/…/pulls/N через gh: даёт и ветку, и базу),
 * если он недоступен (песочница без доступа к API репозитория) — поиск открытых PR
 * (search/issues: автор и заголовок, без ветки). Без gh — пустой объект.
 */
function githubInfo(numbers) {
	const info = {};
	const gh = (args) => execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
	let restWorks = true;
	for (const n of numbers) {
		if (!restWorks) break;
		try {
			const p = JSON.parse(gh(['api', 'repos/' + UPSTREAM_REPO + '/pulls/' + n]));
			info[n] = {
				state: p.merged_at ? 'merged' : p.state, author: p.user.login, title: p.title, body: p.body || '',
				base: p.base.ref, branch: p.head.ref, headOwner: p.head.repo ? p.head.repo.owner.login : null,
				source: 'rest',
			};
		} catch (e) {
			restWorks = false;
		}
	}
	const missing = numbers.filter((n) => !info[n]);
	if (!missing.length) return info;
	// Без REST — поиском с номерами в запросе (searchPullBodies): тот же запрос даёт и описания,
	// и закрытые, и старые PR. Номера, которого нет в выдаче, нет и среди PR: состояние неизвестно
	const found = searchPullBodies(missing);
	if (!found) return info; // gh нет или поиск недоступен: остаются сведения из git
	for (const n of missing) {
		const it = found.get(n);
		info[n] = it ? { state: it.merged ? 'merged' : it.state, author: it.author, title: it.title, body: it.body, source: 'search' }
			: { state: 'unknown', source: 'search' };
	}
	return info;
}

/**
 * Открытые PR поиском GitHub (без REST): {open: Map номер → {author, title}, complete}.
 * Поиск отдаёт не больше 1000 результатов: если открытых больше, complete = false,
 * и отсутствие PR в выдаче не говорит, что он закрыт. Без gh — null.
 */
function searchOpenPulls() {
	let out;
	try {
		out = execFileSync('gh', ['api', '-X', 'GET', 'search/issues', '--paginate', '-f', 'per_page=100',
			'-f', 'q=repo:' + UPSTREAM_REPO + ' is:pr is:open',
			'--jq', '"#total\\t\\(.total_count)", (.items[] | [.number, .user.login, .title] | @tsv)'],
		{ encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
	} catch (e) {
		return null;
	}
	let total = 0;
	const open = new Map();
	for (const l of out.split('\n').filter(Boolean)) {
		const [num, author, title] = l.split('\t');
		if (num === '#total') total = Math.max(total, Number(author));
		else open.set(Number(num), { author, title });
	}
	return { open, complete: open.size >= total };
}

/**
 * PR поиском GitHub: Map номер → {title, body, state, merged, author}. Номера — в самом запросе,
 * по 30 (запрос не длиннее 256 знаков; md/review_batch.md, «Отсев»), — так находятся и закрытые,
 * и старые PR. Поиск полнотекстовый: лишние (где число лишь упомянуто) отсекаются по номеру,
 * а если выдача длиннее страницы (total_count больше, чем пришло), берутся и следующие страницы.
 * Без gh или при сбое поиска — null.
 */
function searchPullBodies(numbers) {
	const out = new Map();
	for (let i = 0; i < numbers.length; i += 30) {
		const chunk = numbers.slice(i, i + 30);
		// Страницы — пока не пришла вся выдача (поиск отдаёт не больше 1000, это 10 страниц)
		for (let page = 1, seen = 0; page <= 10; page++) {
			let result;
			try {
				result = JSON.parse(execFileSync('gh', ['api', '-X', 'GET', 'search/issues', '-f', 'per_page=100',
					'-f', 'page=' + page, '-f', 'q=repo:' + UPSTREAM_REPO + ' is:pr ' + chunk.join(' ')],
				{ encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }));
			} catch (e) {
				return null;
			}
			const items = result.items || [];
			for (const it of items) {
				if (!chunk.includes(it.number)) continue;
				out.set(it.number, { title: it.title, body: it.body || '', state: it.state,
					merged: !!(it.pull_request && it.pull_request.merged_at), author: it.user ? it.user.login : null });
			}
			seen += items.length;
			if (!items.length || seen >= (result.total_count || 0) || chunk.every((n) => out.has(n))) break;
		}
	}
	return out;
}

/** Ветки форка: Map имя ветки → sha (git ls-remote, без авторизации) */
async function forkBranches(fork) {
	const r = await run('git', ['ls-remote', '--heads', 'https://github.com/' + fork + '/chas-ege'], { env: Object.assign({}, process.env, { GIT_TERMINAL_PROMPT: '0' }) });
	const map = new Map();
	if (r.code !== 0) return map;
	for (const line of r.out.split('\n')) {
		const m = /^([0-9a-f]{40})\trefs\/heads\/(.+)$/.exec(line);
		if (m) map.set(m[2], m[1]);
	}
	return map;
}

/**
 * База PR: из GitHub (REST), иначе по содержимому — PR только в md/ идёт в ветку документации.
 * Смотреть надо от обеих баз: ветка документации ушла от devel, и PR, начатый от неё,
 * в диффе devel...PR тащит её собственные коммиты (dev/, md/) — «только md/» там не видно.
 * Но и в devel есть md/ (task_geometry.md и др.): PR в devel, который правит только их,
 * тоже «только md/». Различает их то, от какой ветки у PR меньше своих коммитов:
 * у PR в ветку документации от devel — все её коммиты, которых нет в devel, и наоборот.
 */
function prBase(root, U, n, gh) {
	if (gh && gh.base) return gh.base;
	// Уже влит в ветку документации, но не в devel: дифф с ней пуст, а с devel — чужие коммиты
	const head = prRef(U, n);
	if (gitOk(['merge-base', '--is-ancestor', head, U + '/' + DOC_BRANCH], root) &&
		!gitOk(['merge-base', '--is-ancestor', head, U + '/devel'], root)) return DOC_BRANCH;
	const onlyMd = (base) => {
		const files = git(['diff', '--name-only', U + '/' + base + '...' + head], root).split('\n').filter(Boolean);
		return files.length > 0 && files.every((f) => f.startsWith('md/'));
	};
	if (!onlyMd('devel') && !onlyMd(DOC_BRANCH)) return 'devel';
	const own = (base) => Number(git(['rev-list', '--count', U + '/' + base + '..' + head], root));
	return own(DOC_BRANCH) < own('devel') ? DOC_BRANCH : 'devel';
}

/**
 * mergeCommit, но сбой самого git merge-tree (нет коммита, несвязанные истории у silentpr) не бросает
 * исключение: {conflict: [текст ошибки], failed: текст ошибки}. Так один такой PR не роняет весь отчёт
 * (review-batch.js: в ячейку — текст ошибки, PR идёт как с конфликтом; pr-overlap.js: «не проверено»)
 */
function tryMerge(root, a, b) {
	try {
		return mergeCommit(root, a, b);
	} catch (e) {
		const failed = String(e.message || e).split('\n')[0].slice(0, 200);
		return { conflict: [failed], failed };
	}
}

/** Коммит «a, слитый с b» без рабочей копии: {commit, tree} или {conflict: [файлы]} */
function mergeCommit(root, a, b) {
	if (gitOk(['merge-base', '--is-ancestor', b, a], root)) {
		return { commit: git(['rev-parse', a], root), tree: git(['rev-parse', a + '^{tree}'], root) };
	}
	let tree;
	try {
		tree = git(['merge-tree', '--write-tree', a, b], root).split('\n')[0];
	} catch (e) {
		// Конфликт — код 1 и первой строкой хеш дерева. Иначе это сбой самого merge-tree:
		// нет коммита (git 2.43 и на это отвечает кодом 1, но без дерева), старый git и т. п.
		// Это не конфликт, и пустой список файлов в отчёте только запутал бы
		const out = String(e.stdout || '');
		if (e.status !== 1 || !/^[0-9a-f]{40,64}$/.test(out.split('\n')[0])) {
			throw new Error('git merge-tree ' + a + ' ' + b + ' не сработал (код ' + e.status + '): ' + String(e.stderr || e.message).trim());
		}
		const files = out.split('\n\n')[0].split('\n').slice(1).map((l) => l.split('\t')[1]).filter(Boolean);
		return { conflict: [...new Set(files)] };
	}
	const env = Object.assign({}, process.env, {
		GIT_AUTHOR_NAME: 'review', GIT_AUTHOR_EMAIL: 'review@localhost',
		GIT_COMMITTER_NAME: 'review', GIT_COMMITTER_EMAIL: 'review@localhost',
	});
	const commit = execFileSync('git', ['commit-tree', tree, '-p', a, '-p', b, '-m', 'review: ' + a + ' + ' + b],
		{ cwd: root, env, encoding: 'utf8' }).trim();
	return { commit, tree };
}

function cacheDir(opt) {
	const dir = opt || path.join(os.tmpdir(), 'chas-review');
	fs.mkdirSync(path.join(dir, 'builds'), { recursive: true });
	fs.mkdirSync(path.join(dir, 'logs'), { recursive: true });
	fs.mkdirSync(path.join(dir, 'dists'), { recursive: true });
	return dir;
}

/** node_modules с grunt и canvas (md/how_to_review_PR.md, «Подготовка»); путь к нему */
function nodeModules(root) {
	const nm = path.join(root, 'node_modules');
	const missing = ['.bin/grunt', 'canvas', 'jsdom'].filter((p) => !fs.existsSync(path.join(nm, p)));
	if (missing.length) {
		throw new Error('В ' + nm + ' нет ' + missing.join(', ') + '. Один раз в корне репозитория:\n' +
			'  npm install && npm install --no-save grunt-cli canvas');
	}
	return fs.realpathSync(nm);
}

/** Отметить, что сборкой пользовались сейчас (mtime review-meta.json) */
function touchMeta(dir) {
	const now = new Date();
	try {
		fs.utimesSync(path.join(dir, 'review-meta.json'), now, now);
	} catch (e) {
		// нет файла или нет прав — не повод ронять сборку
	}
}

function readMeta(dir) {
	try {
		return JSON.parse(fs.readFileSync(path.join(dir, 'review-meta.json'), 'utf8'));
	} catch (e) {
		return null;
	}
}

/**
 * Сборка коммита: каталог <cache>/builds/<дерево> с dev/run-node-template.js и lib/
 * (то, что grunt кладёт в build/), и итог npm test в review-meta.json.
 * dist/ (страница отладки dist/sh/otladka.html для sh/headless-debug.mjs) — около 200 МБ,
 * а раннеру и consumers-diff.js он не нужен: хранится, только если попросили (opts.dist),
 * отдельно, в <cache>/dists/<дерево> (distDir).
 * Если такое дерево уже собрано — сразу ответ из кеша; если нужен dist, а в кеше
 * сборка без него, — собирается заново.
 * Два вызова с одним деревом (два PR, слияния которых с базой совпали) не собирают
 * его дважды в одной рабочей копии: второй ждёт первого и получает тот же результат.
 */
const buildsInFlight = new Map();

function buildCommit(root, commit, opts = {}) {
	const tree = git(['rev-parse', commit + '^{tree}'], root);
	const key = path.resolve(opts.cache) + ':' + tree;
	if (!buildsInFlight.has(key)) {
		buildsInFlight.set(key, buildTree(root, commit, tree, opts).finally(() => buildsInFlight.delete(key)));
	}
	return buildsInFlight.get(key);
}

// Версия review-meta.json: сборки из кеша со старой версией собираются заново
// (3 — с dist/ в <cache>/dists)
const META_VERSION = 3;

async function buildTree(root, commit, tree, { cache, log, dist } = {}) {
	const dir = path.join(cache, 'builds', tree);
	const distDir = path.join(cache, 'dists', tree);
	const meta = readMeta(dir);
	// distDir в ответе — только если dist в кеше есть (null — сборка без него)
	const withDist = (o) => Object.assign(o, { distDir: fs.existsSync(distDir) ? distDir : null });
	if (meta && meta.version === META_VERSION && (!dist || fs.existsSync(distDir))) {
		// Время последнего обращения — по review-meta.json: --prune не трогает сборки,
		// которыми недавно пользовались (параллельная пачка, идущий consumers-diff.js)
		touchMeta(dir);
		return withDist(Object.assign({ dir, cached: true }, meta));
	}
	// Каталог без review-meta.json (прерванная сборка), со старой версией или без нужного dist — заново
	for (const d of [dir, distDir]) if (fs.existsSync(d)) fs.rmSync(d, { recursive: true, force: true });

	const nm = nodeModules(root);
	const link = path.join(cache, 'builds', 'node_modules');
	if (!fs.existsSync(link)) fs.symlinkSync(nm, link);

	const wt = path.join(cache, 'wt', tree.slice(0, 12));
	if (fs.existsSync(wt)) git(['worktree', 'remove', '--force', wt], root);
	git(['worktree', 'add', '--detach', '--force', wt, commit], root);
	fs.symlinkSync(nm, path.join(wt, 'node_modules'));
	const logFile = log || path.join(cache, 'logs', tree.slice(0, 12) + '.log');
	const t0 = Date.now();
	let ok = false;
	// Ветка со старой базой иногда собирает бандл без chas-lib с первого раза: тогда ещё раз
	for (let attempt = 0; attempt < 2 && !ok; attempt++) {
		const g = await run(path.join(nm, '.bin', 'grunt'), [], { cwd: wt, log: logFile });
		const bundle = path.join(wt, 'build', 'lib', 'chas-uijs.js');
		ok = g.code === 0 && fs.existsSync(bundle) && fs.statSync(bundle).size > MIN_BUNDLE_SIZE;
	}
	if (!ok) {
		git(['worktree', 'remove', '--force', wt], root);
		return { dir: null, error: 'grunt не собрал бандл, лог: ' + logFile };
	}
	// npm test, а не путь к раннеру: с #3848 раннер лежит в test/, а не в dev/,
	// и scripts.test в package.json самой рабочей копии ведёт к нужному
	const t = await run('npm', ['test'], { cwd: wt });
	// Вывод npm test — в свой лог рядом с логом grunt: по нему разбирают упавшие тесты,
	// не запуская npm test в ../wt-N заново
	const testLog = path.join(cache, 'logs', tree.slice(0, 12) + '.test.log');
	fs.writeFileSync(testLog, t.out);
	const total = /Всего тестов:\s*(\d+),\s*Прошло:\s*(\d+),\s*Упало:\s*(\d+)/.exec(t.out);
	const result = {
		version: META_VERSION, tree, commit, buildMs: Date.now() - t0,
		tests: total ? { total: +total[1], passed: +total[2], failed: +total[3] } : null,
		loadFailures: (t.out.match(/Не удалось загрузить[^\n]*/g) || []),
		// Подключённые лоадером файлы тестов (строки «↳ тест подключён: <путь>», md/tests.md)
		testFiles: [...t.out.matchAll(/тест подключён:\s*(\S+)/g)].map((m) => m[1]).sort(),
		testCode: t.code,
		// Имена упавших тестов (строки «❌ Провален тест: "…"» раннера) и лог целиком
		failedTests: [...t.out.matchAll(/Провален тест: "([^"\n]*)"/g)].map((m) => m[1]),
		testLog,
	};
	// dist — только по просьбе: иначе он уходит вместе с рабочей копией сборки
	if (dist && fs.existsSync(path.join(wt, 'dist'))) fs.renameSync(path.join(wt, 'dist'), distDir);
	fs.renameSync(path.join(wt, 'build'), dir);
	// review-meta.json — последним: по нему сборка считается готовой (и build, и dist)
	fs.writeFileSync(path.join(dir, 'review-meta.json'), JSON.stringify(result, null, '\t'));
	git(['worktree', 'remove', '--force', wt], root);
	return withDist(Object.assign({ dir, cached: false }, result));
}

/**
 * Что лежит в кеше сборок: {trees: [{tree, kb, used, recent}], kb, staleKb}. used — дерево есть
 * в keep (сборки этого запуска); recent — сборкой пользовались за последние keepHours часов
 * (mtime review-meta.json, его обновляет каждое обращение из review-batch.js и consumers-diff.js).
 * staleKb — не used и не recent: то, что удалит pruneCache. Размер — по du -sk
 * (каталог build около 25 МБ, dist около 200 МБ). Кеш сам не чистится: после каждого мержа
 * в devel слияния PR с ним — новые деревья.
 */
function cacheUsage(cache, keep, keepHours = 24) {
	const byTree = new Map();
	for (const sub of ['builds', 'dists']) {
		const d = path.join(cache, sub);
		if (!fs.existsSync(d)) continue;
		for (const name of fs.readdirSync(d)) {
			if (!/^[0-9a-f]{40,64}$/.test(name)) continue; // node_modules и прочее — не сборки
			if (!byTree.has(name)) byTree.set(name, []);
			byTree.get(name).push(path.join(d, name));
		}
	}
	const all = [...byTree.values()].flat();
	const kbOf = new Map();
	if (all.length) {
		for (const line of execFileSync('du', ['-sk'].concat(all), { encoding: 'utf8', maxBuffer: 1 << 24 }).split('\n')) {
			const m = /^(\d+)\t(.+)$/.exec(line);
			if (m) kbOf.set(m[2], Number(m[1]));
		}
	}
	const since = Date.now() - keepHours * 3600 * 1000;
	const recentOf = (tree) => {
		try {
			return fs.statSync(path.join(cache, 'builds', tree, 'review-meta.json')).mtimeMs >= since;
		} catch (e) {
			return false; // прерванная сборка без review-meta.json или один dist без build
		}
	};
	const trees = [...byTree].map(([tree, dirs]) => ({
		tree, dirs, used: keep.has(tree), recent: recentOf(tree), kb: dirs.reduce((s, d) => s + (kbOf.get(d) || 0), 0),
	}));
	const stale = trees.filter((t) => !t.used && !t.recent);
	return {
		trees,
		stale,
		kb: trees.reduce((s, t) => s + t.kb, 0),
		staleKb: stale.reduce((s, t) => s + t.kb, 0),
	};
}

/**
 * Удалить из кеша сборки (build, dist, лог) деревьев не из keep, которыми не пользовались
 * keepHours часов; вернуть, сколько удалено
 */
function pruneCache(cache, keep, keepHours = 24) {
	const u = cacheUsage(cache, keep, keepHours);
	const stale = u.stale;
	for (const t of stale) {
		t.dirs.forEach((d) => fs.rmSync(d, { recursive: true, force: true }));
		fs.rmSync(path.join(cache, 'logs', t.tree.slice(0, 12) + '.log'), { force: true });
		fs.rmSync(path.join(cache, 'logs', t.tree.slice(0, 12) + '.test.log'), { force: true });
	}
	return { count: stale.length, kb: u.staleKb };
}

function stateFile(cache) {
	return path.join(cache, 'state.json');
}

function loadState(cache) {
	try {
		return JSON.parse(fs.readFileSync(stateFile(cache), 'utf8'));
	} catch (e) {
		return {};
	}
}

function saveState(cache, state) {
	fs.writeFileSync(stateFile(cache), JSON.stringify(state, null, '\t'));
}

/**
 * Журнал прогонов dev/consumers-diff.js — <кеш>/consumers-runs.jsonl, по строке JSON на прогон:
 * {time, before, after, beforeTree, afterTree, beforeEval, iterations, out, summary}. Деревья —
 * деревья git сборок (как ключи кеша): по ним review-batch.js находит прогоны на сборке PR,
 * какой бы спецификацией её ни задали (номер PR, коммит, каталог ../wt-N/build)
 */
function consumersRunsFile(cache) {
	return path.join(cache, 'consumers-runs.jsonl');
}

function recordConsumersRun(cache, entry) {
	fs.mkdirSync(cache, { recursive: true });
	fs.appendFileSync(consumersRunsFile(cache), JSON.stringify(entry) + '\n');
}

/** Прогоны из журнала, старые первыми; битые строки пропускаются */
function consumersRuns(cache) {
	let text = '';
	try {
		text = fs.readFileSync(consumersRunsFile(cache), 'utf8');
	} catch (e) {
		return [];
	}
	return text.split('\n').filter(Boolean).map((l) => {
		try {
			return JSON.parse(l);
		} catch (e) {
			return null;
		}
	}).filter(Boolean);
}

/**
 * Правка ханка (строки start … start + count − 1 нового файла; count = 0 — удаление после строки
 * start) не задевает тело функции верхнего уровня name: от «function name(» в начале строки
 * до строки из одной «}» (или «};»). Строка, которая лишь начинается с «}», — не конец:
 * у многострочной сигнатуры с параметрами по умолчанию она есть уже в заголовке
 * («}, vertex2D = [], {» у autoScale, «}) {» у verticesInGivenRange), и правки тела
 * такой функции считались бы правками снаружи. Если функции нет (метод, вложенная функция,
 * имя не из «function name(»), — false: заголовок остаётся подсказкой, как раньше
 */
function outsideTopLevelFunction(lines, name, hunk) {
	if (!name) return false;
	const begin = lines.findIndex((l) => l.startsWith('function ') &&
		l.slice('function '.length).trimStart().startsWith(name) &&
		/^\s*\(/.test(l.slice('function '.length).trimStart().slice(name.length)));
	if (begin < 0) return false;
	const end = lines.findIndex((l, i) => i > begin && /^\};?\s*(\/\/.*)?$/.test(l));
	if (end < 0) return false;
	// Строки — с 1: функция занимает строки begin + 1 … end + 1
	const first = hunk.count ? hunk.start : hunk.start + 0.5;
	const last = hunk.count ? hunk.start + hunk.count - 1 : hunk.start + 0.5;
	return last < begin + 1 || first > end + 1;
}

/**
 * Метод объекта, внутри которого правка ханка: «name: function (…) {» или «name(…) {» с отступом
 * (как setDilationTask внутри «chas2.task = {» в src/chas2/task.js). Заголовок ханка у такой
 * правки — строка объекта («chas2.task = {»), и функции в нём нет. Ищется ближайшее определение
 * метода выше правки, которое её содержит; конец метода — строка «}», «},» или «};» с тем же
 * отступом. Если правка не внутри метода — null.
 */
function enclosingMethod(lines, hunk) {
	const first = hunk.count ? hunk.start : hunk.start + 0.5;
	const last = hunk.count ? hunk.start + hunk.count - 1 : hunk.start + 0.5;
	const keywords = new Set(['if', 'for', 'while', 'switch', 'catch', 'function', 'with', 'return']);
	// Строки — с 1, как в ханке: i — индекс в lines, строка i + 1
	for (let i = Math.min(Math.floor(first) - 1, lines.length - 1); i >= 0; i--) {
		const m = /^(\s+)([A-Za-z_$][\w$]*)\s*(?::\s*(?:async\s+)?function\b[^(]*\(|\([^)]*\)\s*\{\s*$)/.exec(lines[i]);
		if (!m || keywords.has(m[2])) continue;
		const indent = m[1];
		const end = lines.findIndex((l, j) => j > i && l.startsWith(indent + '}') && /^\s*\}[,;]?\s*(\/\/.*)?$/.test(l) &&
			l.length - l.trimStart().length === indent.length);
		// Правка внутри — этот метод; иначе метод выше (вложенный объект с методами внутри большого метода)
		if (end >= 0 && last <= end + 1) return m[2];
	}
	return null;
}

module.exports = {
	UPSTREAM_REPO, KNOWN_FORKS, DOC_BRANCH, outsideTopLevelFunction,
	git, gitOk, resolveCommit, run, pool, repoRoot, upstreamRemote, fetchAll, prRef, githubInfo, searchPullBodies, forkBranches, prBase,
	mergeCommit, tryMerge, cacheDir, nodeModules, buildCommit, readMeta, loadState, saveState, searchOpenPulls, cacheUsage, pruneCache,
	recordConsumersRun, consumersRuns,
};
module.exports.enclosingMethod = enclosingMethod;
