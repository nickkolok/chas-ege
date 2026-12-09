'use strict';
// Тест: названия городов Тюмень, Владивосток, Кемерово в словаре lx (lib/lx.js).
// Потребитель — zdn/matege2024b/9/527391.js (#2782): «границы города …».
// Раннер уже загрузил бандл (build/lib/chas-lib.js): sklonlxkand — глобальная.

module.exports = function registerLxCityNamesTests(QUnit) {
	QUnit.module('lx: Тюмень, Владивосток, Кемерово (lib/lx.js)');

	QUnit.test('Тюмень — женский род, третье склонение', function (assert) {
		var w = sklonlxkand('Тюмень');
		assert.equal(w.re, 'Тюмени', 'границы города Тюмени, а не «Тюменя»');
		assert.equal(w.de, 'Тюмени');
		assert.equal(w.ve, 'Тюмень', 'неодушевлённое: винительный = именительный');
		assert.equal(w.te, 'Тюменью');
		assert.equal(w.pe, 'Тюмени');
		assert.equal(w.rod, 1, 'женский род');
		assert.equal(w.odu, 0, 'неодушевлённое');
	});

	QUnit.test('Владивосток — беглая гласная не выпадает', function (assert) {
		var w = sklonlxkand('Владивосток');
		assert.equal(w.re, 'Владивостока', 'Владивостока, а не «Владивостка»');
		assert.equal(w.de, 'Владивостоку');
		assert.equal(w.te, 'Владивостоком');
		assert.equal(w.pe, 'Владивостоке');
		assert.equal(w.rod, 0, 'мужской род');
	});

	QUnit.test('Кемерово — несклоняемое при родовом слове «город»', function (assert) {
		var w = sklonlxkand('Кемерово');
		['ie', 're', 'de', 've', 'te', 'pe'].forEach(function (p) {
			assert.equal(w[p], 'Кемерово', p + ': в городе Кемерово, из города Кемерово');
		});
		assert.equal(w.skl, 0, 'несклоняемое');
		assert.equal(w.rod, 2, 'средний род');
	});
};
