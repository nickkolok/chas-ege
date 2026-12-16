'use strict';
// Тест: ключ --text раннера dev/run-node-template.js — по строке на задачу, без разметки.
// Раннер запускается отдельным процессом из сборки (build/dev/run-node-template.js, его кладёт grunt)
// на двух маленьких шаблонах во временном каталоге: с HTML в тексте и с preference.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const RUNNER = path.join(__dirname, '..', '..', 'build', 'dev', 'run-node-template.js');

module.exports = function (QUnit) {
	QUnit.module('run-node-template: --text (dev/run-node-template.js)');

	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rnt-text-'));
	const html = path.join(dir, 'html.js');
	fs.writeFileSync(html, "(function () {\n\twindow.vopr.txt = 'Найдите $x$, если x &lt; 3<br/>и x &gt; 1 <img src=\"a.png\">'" +
		" + '<table><tr><td>1</td><td>2</td></tr></table>';\n\twindow.vopr.ver = ['2'];\n})();\n");
	const pref = path.join(dir, 'pref.js');
	fs.writeFileSync(pref, "(function () {\n\tlet preference = ['first', 'second'];\n" +
		"\tlet v = getSelectedPreferenceFromList('rnt-text-test', preference);\n" +
		"\tNAtask.setTask({ text: 'Вариант ' + preference[v], answers: v + 1, preference: [preference] });\n})();\n");

	const run = (...args) => spawnSync(process.execPath, [RUNNER, ...args], { encoding: 'utf8' });

	QUnit.test('Строка задачи: номер, пустое сочетание, текст без разметки, ответ', function (assert) {
		const r = run('--filepath', html, '--iterations', '2', '--seed', '1', '--text');
		assert.strictEqual(r.status, 0, 'код 0; stderr: ' + r.stderr.slice(-300));
		const lines = r.stdout.trimEnd().split('\n');
		assert.deepEqual(lines, [
			'== ' + html,
			'#0\t\tНайдите $x$, если x < 3 и x > 1 [рис.] 1 2\t2',
			'#1\t\tНайдите $x$, если x < 3 и x > 1 [рис.] 1 2\t2',
		], 'заголовок шаблона и две строки задач');
	});

	QUnit.test('С preference — сочетание вторым полем, номера сквозные', function (assert) {
		const r = run('--filepath', pref, '--iterations', '1', '--seed', '1', '--text');
		assert.strictEqual(r.status, 0, 'код 0; stderr: ' + r.stderr.slice(-300));
		assert.deepEqual(r.stdout.trimEnd().split('\n'), [
			'== ' + pref,
			'#0\t["first"]\tВариант first\t1',
			'#1\t["second"]\tВариант second\t2',
		]);
	});

	QUnit.test('--text с --json — ошибка ключей, код 1', function (assert) {
		const r = run('--filepath', html, '--text', '--json');
		assert.strictEqual(r.status, 1);
		assert.ok(/--text не сочетается с --json/.test(r.stderr), r.stderr.split('\n')[0]);
		assert.strictEqual(r.stdout, '', 'в stdout ничего');
	});
};
