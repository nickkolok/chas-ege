'use strict';

const { createWindowWithBundle } = require('../helpers/bundleWindow.js');

module.exports = function (QUnit) {
	QUnit.module('Task: setLocalExtremumTask');

	QUnit.test('Числовые и логические флаги одинаково ограничивают выбор экстремума', function (assert) {
		const window = createWindowWithBundle();
		try {
			window.dvig.dgn = 0;
			for (const [forbidMinY, forbidMaxY, expected] of [
				[1, 0, 'максимума'], [0, 1, 'минимума'],
				[true, false, 'максимума'], [false, true, 'минимума'],
			]) {
				window.vopr.podg();
				// Одинаковая последовательность исключает случайное совпадение обоих вариантов.
				window.Math.seedrandom('extremum');
				window.eval(`NAtask.setLocalExtremumTask({
					expr: 'x^3 - 3*x', extremums: ['-1', '1'],
					forbidMinY: ${forbidMinY}, forbidMaxY: ${forbidMaxY}
				});`);
				assert.ok(window.vopr.txt.includes('точку ' + expected), window.vopr.txt);
			}
		} finally {
			window.close();
		}
	});
};
