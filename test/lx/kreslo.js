'use strict';
// Тест: слово «кресло» в словаре lx (lib/lx.js) — средний род, все 12 падежей.
// Без статьи sklonlxkand('кресло') склонял слово по окончанию и давал родительный
// множественного «кресл» без беглой гласной: chislitlx(5, 'кресло') — «5 кресл».
// Раннер уже загрузил бандл (build/lib/chas-lib.js): chislitlx и sklonlxkand — глобальные.

module.exports = function registerLxKresloTests(QUnit) {
	QUnit.module('lx: кресло (lib/lx.js)');

	QUnit.test('кресло: счётные формы', function (assert) {
		assert.equal(chislitlx(1, 'кресло'), '1 кресло');
		assert.equal(chislitlx(2, 'кресло'), '2 кресла');
		assert.equal(chislitlx(5, 'кресло'), '5 кресел');
		assert.equal(chislitlx(11, 'кресло'), '11 кресел');
		assert.equal(chislitlx(21, 'кресло'), '21 кресло');
		assert.equal(chislitlx(101, 'кресло'), '101 кресло');
		assert.equal(chislitlx(1.5, 'кресло'), '1,5 кресла');
	});

	QUnit.test('кресло: падежи', function (assert) {
		var w = sklonlxkand('кресло');
		assert.equal(w.ie, 'кресло');
		assert.equal(w.re, 'кресла');
		assert.equal(w.de, 'креслу');
		assert.equal(w.ve, 'кресло');
		assert.equal(w.te, 'креслом');
		assert.equal(w.pe, 'кресле');
		assert.equal(w.im, 'кресла');
		assert.equal(w.rm, 'кресел');
		assert.equal(w.dm, 'креслам');
		assert.equal(w.vm, 'кресла');
		assert.equal(w.tm, 'креслами');
		assert.equal(w.pm, 'креслах');
		assert.equal(w.rod, 2, 'средний род');
		assert.equal(w.odu, 0, 'неодушевлённое');
	});

	QUnit.test('кресло: беглая гласная в родительном множественного (регрессия)', function (assert) {
		assert.notEqual(chislitlx(5, 'кресло'), '5 кресл');
		assert.equal(chislitlx(5, 'кресло', 'r'), '5 кресел');
	});
};
