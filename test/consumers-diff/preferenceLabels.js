'use strict';
// Тест: итог «только метки preference» (dev/consumers-diff.js) — задачи те же, переименованы
// только метки; наборы (window.nabor.preferences в main.js) со старой меткой — отдельно.
// Бандл не нужен: consumers-diff.js подключается как модуль, main() при этом не запускается.

const { onlyPreferenceLabels, droppedLabels, staleSets } = require('../../dev/consumers-diff.js');

module.exports = function (QUnit) {
	QUnit.module('consumers-diff: только метки preference (dev/consumers-diff.js)');

	const task = (combo, preference, txt, ver) => ({
		label: 'Combination 1/2 ' + combo + ', Example 1/1', preference, txt, ver: [ver], rsh: '',
	});
	const before = [
		task('[["pack"]]', [['pack', 'curd: число']], 'Пачка', '5'),
		task('[["curd: число"]]', [['pack', 'curd: число']], 'Сырок', '7'),
	];
	const renamed = [
		task('[["pack"]]', [['pack', 'curdNumber']], 'Пачка', '5'),
		task('[["curdNumber"]]', [['pack', 'curdNumber']], 'Сырок', '7'),
	];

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

	QUnit.test('droppedLabels: пропавшие метки; preference и без обёртки в массив', function (assert) {
		assert.deepEqual(droppedLabels(before, renamed), ['curd: число']);
		assert.deepEqual(droppedLabels([{ preference: ['a', 'b'] }], [{ preference: ['a', 'c'] }]), ['b']);
		assert.deepEqual(droppedLabels(before, before), []);
	});

	QUnit.test('staleSets: набор этого шаблона со старой меткой; новый, чужой шаблон и комментарий — нет', function (assert) {
		const mains = [
			{ file: 'zdn/a/main.js', text: "window.nabor.preferences['15245634'] = ['curd: число'];" },
			{ file: 'zdn/b/main.js', text: 'window.nabor.preferences["15245634"] = ["curdNumber"];' },
			{ file: 'zdn/c/main.js', text: "window.nabor.preferences['999'] = ['curd: число'];" },
			{ file: 'zdn/d/main.js', text: "window.comment='15245634';" },
			{ file: 'zdn/e/main.js', text: 'window.nabor.preferences[15245634] = ["pack", "curd: число"];' },
		];
		assert.deepEqual(staleSets(mains, '15245634', ['curd: число']), ['zdn/a/main.js: curd: число', 'zdn/e/main.js: curd: число']);
		assert.deepEqual(staleSets(mains, '15245634', []), [], 'меток не пропало');
	});
};
