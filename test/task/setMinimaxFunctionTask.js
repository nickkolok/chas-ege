'use strict';

/**
 * Тесты NAtask.setMinimaxFunctionTask (src/chas2/task.js): десятичная запятая в концах промежутка.
 * Функция опирается на всю сборку (NAtask.setTask), поэтому — своё окно jsdom
 * с бандлом (test/helpers/bundleWindow.js).
 */

const { createWindowWithBundle } = require('../helpers/bundleWindow.js');

module.exports = function (QUnit) {

	let window = null;

	// Задание по настройкам (строка JS: объекты создаются в окне бандла) — текст
	function makeTask(settingsCode) {
		if (!window) {
			window = createWindowWithBundle();
			window.dvig.dgn = 0;
		}
		window.vopr.podg();
		window.eval('NAtask.setMinimaxFunctionTask(' + settingsCode + ');');
		return String(window.vopr.txt);
	}

	QUnit.module('Task: setMinimaxFunctionTask (src/chas2/task.js)');

	QUnit.test('Дробные концы промежутка — с запятой: «-10{,}5», а не «-10.5»', function (assert) {
		const text = makeTask("{ expr: '-(x+9)^2*e^(-x-9)', leftEnd: '-10.5', rightEnd: '-3.5'," +
			" primaryStep: 0.01, secondaryStep: 0.0001, forbidMinY: true }");
		const flat = text.replace(/ /g, '');
		assert.ok(/-10\{,\}5/.test(flat), text);
		assert.ok(/-3\{,\}5/.test(flat), text);
		assert.notOk(/\d\.\d/.test(text), text);
	});

	QUnit.test('Целые концы промежутка остаются целыми', function (assert) {
		const text = makeTask("{ expr: '-(x+9)^2*e^(-x-9)', leftEnd: '-11', rightEnd: '-3'," +
			" primaryStep: 0.01, secondaryStep: 0.0001, forbidMinY: true }");
		const flat = text.replace(/ /g, '');
		assert.ok(/\$\\left[\[\(]-11;-3\\right[\]\)]\$/.test(flat), text);
	});
};
