'use strict';
// Тест: describe (dev/consumers-diff.js) — подробности строки «изменился» в отчёте.
// Переименованные метки preference — отдельным столбцом и заменами сочетаний: без них
// «изменился» стоял при нулях во всех столбцах (так было у 15245634 при переходе на метки-идентификаторы).
// Бандл не нужен: consumers-diff.js подключается как модуль, main() при этом не запускается.

const { describe } = require('../../dev/consumers-diff.js');

module.exports = function (QUnit) {
	QUnit.module('consumers-diff: describe (dev/consumers-diff.js)');

	const task = (label, preference, txt, ver) => ({ label, preference, txt, ver: [ver], rsh: '' });
	const before = [
		task('Combination 1/2 [["pack"]], Example 1/1', [['pack', 'curd: число']], 'Пачка', '5'),
		task('Combination 2/2 [["curd: число"]], Example 1/1', [['pack', 'curd: число']], 'Сырок', '7'),
	];

	QUnit.test('Переименованы только метки — столбец «метки preference» и замена сочетания', function (assert) {
		const after = [
			task('Combination 1/2 [["pack"]], Example 1/1', [['pack', 'curdNumber']], 'Пачка', '5'),
			task('Combination 2/2 [["curdNumber"]], Example 1/1', [['pack', 'curdNumber']], 'Сырок', '7'),
		];
		assert.strictEqual(describe(before, after),
			'ответ ≠ 0, рисунок ≠ 0, текст ≠ 0, решение ≠ 0 из 2, метки preference ≠ 2; ' +
			'метки: ["curd: число"] → ["curdNumber"]');
	});

	QUnit.test('Метки те же — строки о метках нет, как раньше', function (assert) {
		const after = [before[0], task(before[1].label, before[1].preference, 'Сырок', '8')];
		assert.strictEqual(describe(before, after),
			'ответ ≠ 1, рисунок ≠ 0, текст ≠ 0, решение ≠ 0 из 2; ответ (Combination 2/2 [["curd: число"]], Example 1/1): ["7"] → ["8"]');
	});
};
