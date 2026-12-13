'use strict';
// Тест: слово «ступень» в словаре lx (lib/lx.js) — женский род, 3-е склонение.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): chislitlx и sklonlxkand — глобальные.

module.exports = function (QUnit) {
	QUnit.module('lx: ступень (lib/lx.js)');

	QUnit.test('Счётные формы: 2 ступени, 5 ступеней', function (assert) {
		assert.equal(chislitlx(1, 'ступень'), '1 ступень');
		assert.equal(chislitlx(2, 'ступень'), '2 ступени');
		assert.equal(chislitlx(4, 'ступень'), '4 ступени');
		assert.equal(chislitlx(5, 'ступень'), '5 ступеней');
		assert.equal(chislitlx(11, 'ступень'), '11 ступеней');
		assert.equal(chislitlx(21, 'ступень'), '21 ступень');
		assert.equal(chislitlx(101, 'ступень'), '101 ступень');
		assert.equal(chislitlx(1.5, 'ступень'), '1,5 ступени');
	});

	QUnit.test('Падежи и признаки', function (assert) {
		var s = sklonlxkand('ступень');
		assert.equal(s.re, 'ступени', 'глубина ступени');
		assert.equal(s.de, 'ступени');
		assert.equal(s.ve, 'ступень');
		assert.equal(s.te, 'ступенью');
		assert.equal(s.pe, 'ступени', 'на ступени');
		assert.equal(s.im, 'ступени');
		assert.equal(s.rm, 'ступеней');
		assert.equal(s.dm, 'ступеням');
		assert.equal(s.vm, 'ступени');
		assert.equal(s.tm, 'ступенями');
		assert.equal(s.pm, 'ступенях');
		assert.equal(s.rod, 1, 'женский род');
		assert.equal(s.skl, 3, 'третье склонение');
		assert.equal(s.odu, 0, 'неодушевлённое');
	});

	QUnit.test('Винительный падеж с числительным', function (assert) {
		assert.equal(chislitlx(2, 'ступень', 'v'), '2 ступени', 'покрасили 2 ступени');
		assert.equal(chislitlx(5, 'ступень', 'v'), '5 ступеней');
		assert.equal(chislitlx(21, 'ступень', 'v'), '21 ступень');
	});
};
