#!/usr/bin/env node
'use strict';

/**
 * Список тестов npm test: строка на тест — модуль, имя, число проверок, сколько упало.
 * Нужен, чтобы сверить список до и после переноса или переименования тестов
 * (md/tests.md, «Перенос тестов без потерь»): число «Всего тестов» его не заменяет —
 * два потерянных теста и два новых дают то же число.
 *
 * Как пользоваться (сборка build/ в каждой рабочей копии уже есть — grunt):
 *   node dev/test-list.js > /tmp/after.tsv                        # тесты этой рабочей копии
 *   node dev/test-list.js --root ../wt-3910 > /tmp/after.tsv      # другой рабочей копии
 *   node dev/test-list.js --compare ../fx0 ../wt-3910             # сверить две копии
 *
 * --compare A B: прогоняет тесты в обеих копиях и печатает, каких тестов (имя, число проверок,
 * упавших) нет в одной из них; модуль при сверке отбрасывается — при переносе он обычно
 * меняется (кроме «Math Functions»: от имени зависит зерно, md/tests.md). Одинаковые
 * имена в разных модулях — норма: сверяется отсортированный список, с повторами.
 * Код возврата: 0 — списки совпадают (или просто напечатан список), 1 — расходятся,
 * 2 — тесты не прогнались (нет сборки, «Не удалось загрузить» и т. п.; вывод npm test — в stderr).
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

// Режим перехватчика: файл подгружен через node -r в процесс раннера тестов
if (process.env.TEST_LIST_OUT && require.main !== module) {
	const Module = require('module');
	const orig = Module.prototype.require;
	Module.prototype.require = function (id) {
		const q = orig.apply(this, arguments);
		if (id === 'qunit' && !q.__testListHooked) {
			q.__testListHooked = true;
			const rows = [];
			q.testDone((d) => rows.push([d.module, d.name, d.total, d.failed].join('\t')));
			q.done(() => fs.writeFileSync(process.env.TEST_LIST_OUT, rows.join('\n') + (rows.length ? '\n' : '')));
		}
		return q;
	};
	return;
}

function list(root) {
	const runner = path.join(root, 'test', 'run-node-tests.js');
	if (!fs.existsSync(runner)) throw new Error('Нет ' + runner + ': это не рабочая копия chas-ege?');
	const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'test-list-')), 'list.tsv');
	const r = spawnSync(process.execPath, ['-r', __filename, runner], {
		cwd: root, env: Object.assign({}, process.env, { TEST_LIST_OUT: out }), encoding: 'utf8', maxBuffer: 1 << 28,
	});
	const text = (r.stdout || '') + (r.stderr || '');
	if (!fs.existsSync(out) || /Не удалось загрузить/.test(text)) {
		process.stderr.write(text);
		console.error('Тесты в ' + root + ' не прогнались (код ' + r.status + ').');
		process.exit(2);
	}
	return fs.readFileSync(out, 'utf8').split('\n').filter(Boolean);
}

function main() {
	const argv = process.argv.slice(2);
	if (argv.includes('-h') || argv.includes('--help')) {
		console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0]);
		return;
	}
	const ci = argv.indexOf('--compare');
	if (ci >= 0) {
		const [a, b] = argv.slice(ci + 1, ci + 3).map((p) => path.resolve(p));
		if (!a || !b) throw new Error('--compare: две рабочие копии');
		const key = (l) => l.split('\t').slice(1).join('\t');
		const count = (rows) => rows.map(key).reduce((m, k) => m.set(k, (m.get(k) || 0) + 1), new Map());
		const [la, lb] = [list(a), list(b)];
		const [ca, cb] = [count(la), count(lb)];
		const diff = (x, y) => [...x].flatMap(([k, n]) => Array(Math.max(0, n - (y.get(k) || 0))).fill(k));
		const onlyA = diff(ca, cb);
		const onlyB = diff(cb, ca);
		const sum = (rows) => rows.reduce((s, l) => s + Number(l.split('\t')[2]), 0);
		console.log('тестов: ' + la.length + ' и ' + lb.length + '; проверок: ' + sum(la) + ' и ' + sum(lb));
		onlyA.forEach((k) => console.log('- ' + k.replace(/\t/g, ' | ')));
		onlyB.forEach((k) => console.log('+ ' + k.replace(/\t/g, ' | ')));
		console.log(onlyA.length || onlyB.length ? 'Списки расходятся: только в первой ' + onlyA.length + ', только во второй ' + onlyB.length + '.'
			: 'Списки совпадают (имя, число проверок, упавшие).');
		process.exitCode = onlyA.length || onlyB.length ? 1 : 0;
		return;
	}
	const ri = argv.indexOf('--root');
	const root = path.resolve(ri >= 0 ? argv[ri + 1] : process.cwd());
	process.stdout.write(list(root).sort().join('\n') + '\n');
}

try {
	main();
} catch (e) {
	console.error(e.message);
	process.exit(2);
}
