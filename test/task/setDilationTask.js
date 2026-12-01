'use strict';

/**
 * Тесты NAtask.setDilationTask (src/chas2/task.js): как в условии названа данная величина.
 * Функция опирается на всю сборку (NAtask.setTask, склонение), поэтому — своё окно jsdom
 * с бандлом (test/helpers/bundleWindow.js).
 */

const { createWindowWithBundle } = require('../helpers/bundleWindow.js');

module.exports = function (QUnit) {

	let window = null;

	// Задание по настройкам (строка JS: объекты создаются в окне бандла) — текст и ответ
	function makeTask(settingsCode) {
		if (!window) {
			window = createWindowWithBundle();
			window.dvig.dgn = 0;
			window.eval("lx_declareClarifiedPhrase('площадь', 'грани');");
		}
		window.vopr.podg();
		window.eval('NAtask.setDilationTask(' + settingsCode + ');');
		return { text: String(window.vopr.txt), answers: Array.prototype.slice.call(window.vopr.ver).map(Number) };
	}

	QUnit.module('Task: setDilationTask (src/chas2/task.js)');

	QUnit.test('all: true — «все его рёбра», без него — «его ребро»', function (assert) {
		const all = makeTask("{ measurements: [{ name: 'объём', power: 3 }, { name: 'ребро', power: 1, primary: true, all: true }]," +
			" figureName: 'правильный тетраэдр', dilationCoefficient: 2, choosePhrase: 2 }");
		assert.ok(/, если все его р[её]бра (увелич|уменьш)ить в 2 раза\?/.test(all.text), all.text);
		assert.deepEqual(all.answers, [8], 'ответ — 2³');

		const one = makeTask("{ measurements: [{ name: 'объём', power: 3 }, { name: 'ребро', power: 1, primary: true }]," +
			" figureName: 'куб', dilationCoefficient: 3, choosePhrase: 2 }");
		assert.ok(/, если его ребро (увелич|уменьш)ить в 3 раза\?/.test(one.text), one.text);
	});

	QUnit.test('all: true и данная величина не primary — «все его рёбра увеличились»', function (assert) {
		// Без primary величины перемешиваются: ищем задание, где данная — рёбра
		let text = '';
		for (let i = 0; i < 50 && !/р[её]бра/.test(text); i++) {
			text = makeTask("{ measurements: [{ name: 'объём', power: 3 }, { name: 'ребро', power: 1, all: true }]," +
				" figureName: 'правильный тетраэдр', dilationCoefficient: 2, choosePhrase: 2 }").text;
		}
		assert.ok(/, если все его р[её]бра (увелич|уменьш)ились в 2 раза\?/.test(text), text);
	});

	QUnit.test('«площадь его грани», «площадь его поверхности», а не «его площадь …»', function (assert) {
		const face = makeTask("{ measurements: [{ name: 'объём', power: 3 }, { name: 'площадь грани', power: 2, primary: true }]," +
			" figureName: 'правильный тетраэдр', dilationCoefficient: 2, choosePhrase: 2 }");
		assert.ok(/, если площадь его грани (увелич|уменьш)ить в 4 раза\?/.test(face.text), face.text);
		assert.deepEqual(face.answers, [8], 'ответ — 2³');

		const surface = makeTask("{ measurements: [{ name: 'ребро', power: 1 }, { name: 'площадь поверхности', power: 2, primary: true }]," +
			" figureName: 'куб', dilationCoefficient: 5, choosePhrase: 2 }");
		assert.ok(/, если площадь его поверхности (увелич|уменьш)ить в 25 раз\?/.test(surface.text), surface.text);
	});

	QUnit.test('forbidDirectReplacements — слова не переставляются', function (assert) {
		const task = makeTask("{ measurements: [{ name: 'объём', power: 3 }, { name: 'площадь грани', power: 2, primary: true }]," +
			" figureName: 'правильный тетраэдр', dilationCoefficient: 2, choosePhrase: 2, forbidDirectReplacements: true }");
		assert.ok(/, если его площадь грани /.test(task.text), task.text);
	});
};
