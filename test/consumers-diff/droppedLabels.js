'use strict';
// Тест: droppedLabels (dev/consumers-diff.js) — метки preference, которые были в задачах «до»
// и пропали в задачах «после».
// Бандл не нужен: consumers-diff.js подключается как модуль, main() при этом не запускается.

const { droppedLabels } = require('../../dev/consumers-diff.js');
const { before, renamed } = require('../helpers/preferenceTasks.js');

module.exports = function (QUnit) {
	QUnit.module('consumers-diff: droppedLabels (dev/consumers-diff.js)');

	QUnit.test('droppedLabels: пропавшие метки; preference и без обёртки в массив', function (assert) {
		assert.deepEqual(droppedLabels(before, renamed), ['curd: число']);
		assert.deepEqual(droppedLabels([{ preference: ['a', 'b'] }], [{ preference: ['a', 'c'] }]), ['b']);
		assert.deepEqual(droppedLabels(before, before), []);
	});
};
