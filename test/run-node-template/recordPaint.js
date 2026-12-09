'use strict';
// Тест: ключ --record-paint раннера dev/run-node-template.js — вызовы ctx в paint чертежей
// в поле paint задачи. Раннер запускается отдельным процессом из сборки
// (build/dev/run-node-template.js, его кладёт grunt) на маленьких шаблонах во временном каталоге.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const RUNNER = path.join(__dirname, '..', '..', 'build', 'dev', 'run-node-template.js');

// Без npm-пакета «canvas» чертежи не рисуются: тогда проверяем только отказ раннера
let hasCanvas = true;
try {
	require.resolve('canvas');
} catch (e) {
	hasCanvas = false;
}

module.exports = function (QUnit) {
	QUnit.module('run-node-template: --record-paint (dev/run-node-template.js)');

	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rnt-paint-'));
	// Два чертежа; второй берёт случайное число в paint — запись не должна сдвинуть ГСЧ
	const two = path.join(dir, 'two.js');
	fs.writeFileSync(two, "(function () {\n" +
		"\tNAtask.setTask({ text: 'Найдите ' + sl(1, 100) + '.', answers: 1 });\n" +
		"\tNAtask.modifiers.addCanvasIllustration({ width: 100, height: 100, paint: function (ct) {\n" +
		"\t\tct.translate(50, 50);\n" +
		"\t\tct.fillText('8', -10.12345, 4.5);\n" +
		"\t\tct.font = '12px sans-serif';\n" +
		"\t} });\n" +
		"\tNAtask.modifiers.addCanvasIllustration({ width: 100, height: 100, paint: function (ct) {\n" +
		"\t\tct.fillText(String(sl(1, 9)), 1, 2);\n" +
		"\t\tct.drawLine(0, 0, 10, 0);\n" +
		"\t} });\n" +
		"})();\n");
	const plain = path.join(dir, 'plain.js');
	fs.writeFileSync(plain, "(function () {\n\tNAtask.setTask({ text: 'Без чертежа', answers: 1 });\n})();\n");

	const run = (...args) => spawnSync(process.execPath, [RUNNER, ...args], { encoding: 'utf8' });

	QUnit[hasCanvas ? 'test' : 'skip']('Вызовы — по массиву на чертёж; задачи те же, что без ключа', function (assert) {
		const without = run('--filepath', two, '--iterations', '3', '--seed', '5', '--json');
		const withKey = run('--filepath', two, '--iterations', '3', '--seed', '5', '--json', '--record-paint');
		assert.strictEqual(withKey.status, 0, 'код 0; stderr: ' + withKey.stderr.slice(-300));
		const a = JSON.parse(without.stdout);
		const b = JSON.parse(withKey.stdout);
		const paints = b.map((t) => t.paint);
		b.forEach((t) => { delete t.paint; });
		assert.deepEqual(b, a, 'без поля paint — те же задачи, что без ключа, вместе с картинками');

		assert.strictEqual(paints[0].length, 2, 'два чертежа — два массива');
		assert.deepEqual(paints[0][0], [['translate', 50, 50], ['fillText', '8', -10.123, 4.5]],
			'первый чертёж: аргументы как переданы, до translate; числа — до 0,001; присваивание font не записано');
		assert.strictEqual(paints[0][1][0][0], 'fillText', 'второй чертёж — вторым');
		assert.ok(/^[1-9]$/.test(paints[0][1][0][1]), 'подпись — случайная цифра из paint: ' + paints[0][1][0][1]);
		assert.deepEqual(paints[0][1][1], ['drawLine', 0, 0, 10, 0], 'методы lib/canvas.js — тоже');
	});

	QUnit[hasCanvas ? 'test' : 'skip']('Шаблон без чертежа — paint пустой', function (assert) {
		const r = run('--filepath', plain, '--json', '--record-paint');
		assert.strictEqual(r.status, 0, 'код 0; stderr: ' + r.stderr.slice(-300));
		assert.deepEqual(JSON.parse(r.stdout)[0].paint, []);
	});

	QUnit.test('Без --json — ошибка ключей, код 1', function (assert) {
		const r = run('--filepath', plain, '--record-paint');
		assert.strictEqual(r.status, 1);
		assert.ok(/--record-paint/.test(r.stderr), r.stderr.split('\n')[0]);
		assert.strictEqual(r.stdout, '', 'в stdout ничего');
	});
};
