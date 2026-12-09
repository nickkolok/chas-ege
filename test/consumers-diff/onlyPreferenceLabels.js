'use strict';
// Тест: onlyPreferenceLabels (dev/consumers-diff.js) — итог «только метки preference»:
// задачи те же, переименованы только метки.
// Бандл не нужен: consumers-diff.js подключается как модуль, main() при этом не запускается.

const { onlyPreferenceLabels } = require('../../dev/consumers-diff.js');
const { task, before, renamed } = require('../helpers/preferenceTasks.js');

module.exports = function (QUnit) {
	QUnit.module('consumers-diff: onlyPreferenceLabels (dev/consumers-diff.js)');

	QUnit.test('onlyPreferenceLabels: переименованы только метки — да', function (assert) {
		assert.strictEqual(onlyPreferenceLabels(before, renamed), true);
	});

	QUnit.test('onlyPreferenceLabels: изменились и задачи, или ничего не изменилось — нет', function (assert) {
		const alsoAnswer = [renamed[0], task('[["curdNumber"]]', [['pack', 'curdNumber']], 'Сырок', '8')];
		assert.strictEqual(onlyPreferenceLabels(before, alsoAnswer), false, 'другой ответ');
		const alsoText = [renamed[0], task('[["curdNumber"]]', [['pack', 'curdNumber']], 'Творожный сырок', '7')];
		assert.strictEqual(onlyPreferenceLabels(before, alsoText), false, 'другой текст');
		assert.strictEqual(onlyPreferenceLabels(before, before), false, 'метки те же');
		assert.strictEqual(onlyPreferenceLabels(before, renamed.slice(0, 1)), false, 'задач меньше');
		assert.strictEqual(onlyPreferenceLabels([], []), false, 'задач нет');
	});
};
