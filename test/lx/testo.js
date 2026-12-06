'use strict';
// Тест: слово «тесто» в словаре lx (lib/lx.js) — средний род, все 12 падежей.
// Без статьи sklonlxkand('тесто') склонял слово по окончанию и брал за образец числительное
// lx['сто'] (lib/lxchisl.js, старая запись i/r/d/v/t/p): все формы — «теundefined».
// Раннер уже загрузил бандл (build/lib/chas-lib.js): chislitlx и sklonlxkand — глобальные.

module.exports = function registerLxTestoTests(QUnit) {
	QUnit.module('lx: тесто (lib/lx.js)');

	QUnit.test('тесто: падежи', function (assert) {
		var w = sklonlxkand('тесто');
		assert.equal(w.ie, 'тесто');
		assert.equal(w.re, 'теста');
		assert.equal(w.de, 'тесту');
		assert.equal(w.ve, 'тесто');
		assert.equal(w.te, 'тестом');
		assert.equal(w.pe, 'тесте');
		assert.equal(w.im, 'теста');
		assert.equal(w.rm, 'тест');
		assert.equal(w.dm, 'тестам');
		assert.equal(w.vm, 'теста');
		assert.equal(w.tm, 'тестами');
		assert.equal(w.pm, 'тестах');
		assert.equal(w.rod, 2, 'средний род');
		assert.equal(w.odu, 0, 'неодушевлённое');
	});

	QUnit.test('тесто: с дробным числом — родительный единственного', function (assert) {
		assert.equal(chislitlx(1.5, 'тесто'), '1,5 теста');
		assert.equal(chislitlx(2.5, 'тесто'), '2,5 теста');
	});

	QUnit.test('тесто: не клонируется числительное «сто» (регрессия)', function (assert) {
		assert.equal(sklonlxkand('тесто').re, 'теста');
		assert.notEqual(sklonlxkand('тесто').ie, 'теundefined');
	});
};
