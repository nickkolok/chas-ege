'use strict';
// Тест: субстантивированные названия прудов (skl:5) в словаре lx (lib/lx.js).
// Потребитель — zdn/matege2024b/9/527391.js (#2782): «площадь пруда …».
// Раннер уже загрузил бандл (build/lib/chas-lib.js): sklonlxkand — глобальная.

module.exports = function registerLxPrudNamesTests(QUnit) {
	QUnit.module('lx: названия прудов, skl:5 (lib/lx.js)');

	var names = [
		['Верхний', 'Верхнего', 'Верхним', 'Верхнем', 'Верхние', 'Верхних'],
		['Нижний', 'Нижнего', 'Нижним', 'Нижнем', 'Нижние', 'Нижних'],
		['Заводской', 'Заводского', 'Заводским', 'Заводском', 'Заводские', 'Заводских'],
		['Городской', 'Городского', 'Городским', 'Городском', 'Городские', 'Городских'],
		['Лесной', 'Лесного', 'Лесным', 'Лесном', 'Лесные', 'Лесных'],
		['Лебяжий', 'Лебяжьего', 'Лебяжьим', 'Лебяжьем', 'Лебяжьи', 'Лебяжьих']
	];

	QUnit.test('Родительный: площадь пруда Верхнего, а не «Верхния»', function (assert) {
		names.forEach(function (p) {
			assert.equal(sklonlxkand(p[0]).re, p[1], 'площадь пруда ' + p[1]);
		});
	});

	QUnit.test('Остальные падежи единственного числа', function (assert) {
		names.forEach(function (p) {
			var w = sklonlxkand(p[0]);
			assert.equal(w.ie, p[0]);
			assert.equal(w.ve, p[0], p[0] + ': неодушевлённое, винительный = именительный');
			assert.equal(w.te, p[2], p[0] + ': творительный');
			assert.equal(w.pe, p[3], p[0] + ': предложный');
		});
	});

	QUnit.test('Множественное число и признаки', function (assert) {
		names.forEach(function (p) {
			var w = sklonlxkand(p[0]);
			assert.equal(w.im, p[4], p[0] + ': именительный мн.');
			assert.equal(w.rm, p[5], p[0] + ': родительный мн.');
			assert.equal(w.rod, 0, p[0] + ': мужской род');
			assert.equal(w.odu, 0, p[0] + ': неодушевлённое');
			assert.equal(w.skl, 5, p[0] + ': адъективное склонение');
		});
	});
};
