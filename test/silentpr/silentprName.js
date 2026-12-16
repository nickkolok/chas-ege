'use strict';
// Тест: silentprName (dev/silentpr.js) — имя ветки silentpr по автору и ветке PR (md/silentpr.md).

const { silentprName } = require('../../dev/silentpr.js');

module.exports = function (QUnit) {
	QUnit.module('silentpr: silentprName (dev/silentpr.js)');

	QUnit.test('Имя silentpr: автор в нижнем регистре, ветка как есть (и с «/»)', function (assert) {
		assert.strictEqual(silentprName('SugarHedgehog', 'newTask_27068'), 'silentpr/sugarhedgehog/newTask_27068');
		assert.strictEqual(silentprName('chas-ege-ellariya', 'claude/genpifag-cache'), 'silentpr/chas-ege-ellariya/claude/genpifag-cache');
	});
};
