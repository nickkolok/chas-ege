'use strict';
// Тест: словосочетание «Нижний Тагил» в словаре lxsoch (lib/lxsoch.js).
// Потребитель — zdn/matege2024b/9/527391.js (#2782): «границы города …».
// Раннер уже загрузил бандл (build/lib/chas-lib.js): sklonlxkand — глобальная.

module.exports = function registerLxsochNizhniyTagilTests(QUnit) {
	QUnit.module('lxsoch: Нижний Тагил (lib/lxsoch.js)');

	QUnit.test('Склоняются обе части: границы города Нижнего Тагила', function (assert) {
		var w = sklonlxkand('Нижний Тагил');
		assert.equal(w.ie, 'Нижний Тагил');
		assert.equal(w.re, 'Нижнего Тагила', 'не «Нижний Тагила»');
		assert.equal(w.de, 'Нижнему Тагилу');
		assert.equal(w.ve, 'Нижний Тагил', 'неодушевлённое: винительный = именительный');
		assert.equal(w.te, 'Нижним Тагилом');
		assert.equal(w.pe, 'Нижнем Тагиле');
		assert.equal(w.rod, 0, 'мужской род');
		assert.equal(w.odu, 0, 'неодушевлённое');
	});
};
