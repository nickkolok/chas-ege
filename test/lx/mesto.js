'use strict';
// Тест: слово «место» в словаре lx (lib/lx.js) — средний род, все 12 падежей.
// До появления статьи sklonlxkand('место') клонировал числительное lx['сто']
// (lib/lxchisl.js, старая запись i/r/d/v/t/p) и давал «меundefined» — см. ревью #3571.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): chislitlx и sklonlxkand — глобальные.

module.exports = function registerLxMestoTests(QUnit) {
	QUnit.module('lx: место (lib/lx.js)');

	QUnit.test('место: счётные формы', function (assert) {
		assert.equal(chislitlx(1, 'место'), '1 место');
		assert.equal(chislitlx(2, 'место'), '2 места');
		assert.equal(chislitlx(5, 'место'), '5 мест');
		assert.equal(chislitlx(11, 'место'), '11 мест');
		assert.equal(chislitlx(21, 'место'), '21 место');
		assert.equal(chislitlx(101, 'место'), '101 место');
		assert.equal(chislitlx(1.5, 'место'), '1,5 места');
	});

	QUnit.test('место: падежи', function (assert) {
		var m = sklonlxkand('место');
		assert.equal(m.ie, 'место');
		assert.equal(m.re, 'места');
		assert.equal(m.de, 'месту');
		assert.equal(m.ve, 'место');
		assert.equal(m.te, 'местом');
		assert.equal(m.pe, 'месте');
		assert.equal(m.im, 'места');
		assert.equal(m.rm, 'мест');
		assert.equal(m.dm, 'местам');
		assert.equal(m.vm, 'места');
		assert.equal(m.tm, 'местами');
		assert.equal(m.pm, 'местах');
		assert.equal(m.rod, 2, 'средний род');
		assert.equal(m.odu, 0, 'неодушевлённое');
	});

	QUnit.test('место: не клонируется числительное «сто» (регрессия)', function (assert) {
		assert.notEqual(chislitlx(5, 'место'), '5 меundefined');
		assert.equal(sklonlxkand('место').ie, 'место');
	});
};
