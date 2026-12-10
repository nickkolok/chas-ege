'use strict';
// Тест: словосочетание «боковое ребро» в словаре lxsoch (lib/lxsoch.js) — падежи и счётные формы.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): sklonlxkand и chislitlx — глобальные.

module.exports = function registerLxsochBokovoeRebroTests(QUnit) {
	QUnit.module('lxsoch: боковое ребро (lib/lxsoch.js)');

	QUnit.test('Косвенные падежи: склоняются и прилагательное, и существительное', function (assert) {
		var t = sklonlxkand('боковое ребро');
		assert.equal(t.ie, 'боковое ребро');
		assert.equal(t.re, 'бокового ребра');
		assert.equal(t.de, 'боковому ребру');
		assert.equal(t.ve, 'боковое ребро', 'неодушевлённое: винительный = именительный');
		assert.equal(t.te, 'боковым ребром');
		assert.equal(t.pe, 'боковом ребре');
		assert.equal(t.rod, 2, 'средний род');
		assert.equal(t.odu, 0, 'неодушевлённое');
	});

	QUnit.test('Множественное число: рёбра с ё', function (assert) {
		var t = sklonlxkand('боковое ребро');
		assert.equal(t.im, 'боковые рёбра');
		assert.equal(t.rm, 'боковых рёбер');
		assert.equal(t.dm, 'боковым рёбрам');
		assert.equal(t.vm, 'боковые рёбра');
		assert.equal(t.tm, 'боковыми рёбрами');
		assert.equal(t.pm, 'боковых рёбрах');
	});

	QUnit.test('Счётные формы', function (assert) {
		assert.equal(chislitlx(1, 'боковое ребро'), '1 боковое ребро');
		assert.equal(chislitlx(2, 'боковое ребро'), '2 боковых ребра');
		assert.equal(chislitlx(5, 'боковое ребро'), '5 боковых рёбер');
		assert.equal(chislitlx(11, 'боковое ребро'), '11 боковых рёбер');
		assert.equal(chislitlx(21, 'боковое ребро'), '21 боковое ребро');
		assert.equal(chislitlx(2, 'боковое ребро', 't'), '2 боковыми рёбрами');
	});
};
