'use strict';
// Тест: итог раннера dev/run-node-template.js по сочетаниям preference — сколько задач выдало каждое
// и какие не выдали ни одной. Раннер запускается отдельным процессом из сборки
// (build/dev/run-node-template.js, его кладёт grunt) на маленьких шаблонах во временном каталоге.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const RUNNER = path.join(__dirname, '..', '..', 'build', 'dev', 'run-node-template.js');

module.exports = function (QUnit) {
	// Временный каталог с шаблонами удаляется после последнего теста модуля
	QUnit.module('run-node-template: итог по сочетаниям preference (dev/run-node-template.js)', {
		after() {
			fs.rmSync(dir, { recursive: true, force: true });
		},
	});

	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rnt-summary-'));
	// Сочетание broken не выдаёт задач никогда: retryWhileError исчерпывает попытки
	const broken = path.join(dir, 'broken.js');
	fs.writeFileSync(broken, "(function () {\n\tretryWhileError(function () {\n" +
		"\t\tlet preference = ['ok', 'broken'];\n" +
		"\t\tlet v = preference[getSelectedPreferenceFromList('rnt-summary-broken', preference)];\n" +
		"\t\tgenAssert(v !== 'broken', 'broken не выдаёт задач');\n" +
		"\t\tNAtask.setTask({ text: 'Вариант ' + v, answers: 1, preference: [preference] });\n" +
		"\t}, 5);\n})();\n");
	const fine = path.join(dir, 'fine.js');
	fs.writeFileSync(fine, "(function () {\n\tlet preference = ['first', 'second'];\n" +
		"\tlet v = getSelectedPreferenceFromList('rnt-summary-fine', preference);\n" +
		"\tNAtask.setTask({ text: 'Вариант ' + preference[v], answers: v + 1, preference: [preference] });\n})();\n");
	const never = path.join(dir, 'never.js');
	fs.writeFileSync(never, "(function () {\n\tretryWhileError(function () {\n" +
		"\t\tgenAssert(false, 'задач нет');\n\t}, 5);\n})();\n");

	const run = (...args) => spawnSync(process.execPath, [RUNNER, ...args], { encoding: 'utf8' });

	QUnit.test('Сочетание без задач: итог шаблона и общий список в конце, код 1', function (assert) {
		const r = run('--filepath', broken, '--iterations', '3', '--seed', '1', '--json', '--quiet');
		assert.strictEqual(r.status, 1, 'код 1');
		assert.strictEqual(JSON.parse(r.stdout).length, 3, 'в JSON — только 3 задачи сочетания ok');
		const head = r.stderr.split('\n').find((l) => l.startsWith('[' + broken + ']'));
		assert.strictEqual(head, undefined, 'итог не начинается с «[путь]» — так dev/consumers-diff.js ищет ошибку шаблона');
		assert.ok(r.stderr.includes('Итог [' + broken + ']: выдано задач по сочетаниям preference:\n' +
			'  1/2 ["ok"]: 3 из 3\n' +
			'  2/2 ["broken"]: 0 из 3 — ни одной задачи\n'), 'итог шаблона по сочетаниям');
		assert.ok(r.stderr.trimEnd().endsWith('Ни одной задачи не выдали (1):\n  ' + broken + ' ["broken"]'),
			'общий список — последним в stderr: ' + r.stderr.slice(-200));
	});

	QUnit.test('Все задачи сгенерированы — итога нет, код 0', function (assert) {
		const r = run('--filepath', fine, '--iterations', '2', '--seed', '1', '--json', '--quiet');
		assert.strictEqual(r.status, 0, 'код 0; stderr: ' + r.stderr.slice(-300));
		assert.strictEqual(JSON.parse(r.stdout).length, 4, '2 сочетания × 2 задачи');
		assert.notOk(r.stderr.includes('выдано задач'), 'нет итога по сочетаниям');
		assert.notOk(r.stderr.includes('Ни одной задачи не выдали'), 'нет общего списка');
	});

	QUnit.test('Шаблон падает уже на первом прогоне — он в общем списке', function (assert) {
		const r = run('--filepath', never, '--filepath', fine, '--iterations', '1', '--seed', '1', '--json', '--quiet');
		assert.strictEqual(r.status, 1, 'код 1');
		assert.strictEqual(JSON.parse(r.stdout).length, 2, 'задачи второго шаблона на месте');
		assert.ok(r.stderr.trimEnd().endsWith('Ни одной задачи не выдали (1):\n  ' + never +
			' (первый прогон, до перебора preference)'), r.stderr.slice(-200));
	});
};
