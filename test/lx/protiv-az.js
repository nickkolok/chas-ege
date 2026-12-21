'use strict';
// Тест: статьи lx, которые исправляют Az.js (lib/az-morphology.js). Словарь lx выше Az.js,
// поэтому без этих статей шаблоны писали бы «65 грамм», «на 5 килограмм», «маркёр», «взяли минтая».

module.exports = function registerLxProtivAzTests(QUnit) {
	QUnit.module('lx: статьи выше Az.js (lib/lx.js)');

	QUnit.test('грамм, килограмм: родительный множественного — «граммов», «килограммов»', function(assert) {
		assert.equal(chislitlx(65, 'грамм'), '65 граммов');
		assert.equal(chislitlx(5, 'килограмм'), '5 килограммов');
		assert.equal(chislitlx(3, 'килограмм'), '3 килограмма');
	});

	QUnit.test('маркер — не «маркёр»', function(assert) {
		assert.equal(sklonlxkand('маркер').re, 'маркера');
		assert.equal(chislitlx(14, 'маркер'), '14 маркеров');
	});

	QUnit.test('минтай как продукт — неодушевлённый: «взяли минтай»', function(assert) {
		assert.equal(sklonlxkand('минтай').ve, 'минтай');
		assert.equal(sklonlxkand('минтай').odu, 0);
	});
};
