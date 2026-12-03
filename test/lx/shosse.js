'use strict';
// Тест: слово «шоссе» в словаре lx (lib/lx.js) — несклоняемое, средний род.
// Без статьи sklonlxkand('шоссе') склонял слово по окончанию, как «море»:
// «шосся», «шоссю», «шоссей»; chislitlx(5, 'шоссе') — «5 шоссей».
// Раннер уже загрузил бандл (build/lib/chas-lib.js): chislitlx и sklonlxkand — глобальные.

module.exports = function registerLxShosseTests(QUnit) {
	QUnit.module('lx: шоссе (lib/lx.js)');

	QUnit.test('шоссе: все падежи — «шоссе»', function (assert) {
		var w = sklonlxkand('шоссе');
		['ie', 're', 'de', 've', 'te', 'pe', 'im', 'rm', 'dm', 'vm', 'tm', 'pm'].forEach(function (form) {
			assert.equal(w[form], 'шоссе', form);
		});
		assert.equal(w.rod, 2, 'средний род');
		assert.equal(w.odu, 0, 'неодушевлённое');
	});

	QUnit.test('шоссе: с числом', function (assert) {
		assert.equal(chislitlx(1, 'шоссе'), '1 шоссе');
		assert.equal(chislitlx(2, 'шоссе'), '2 шоссе');
		assert.equal(chislitlx(5, 'шоссе'), '5 шоссе');
		assert.equal(chislitlx(5, 'шоссе', 'r'), '5 шоссе');
		assert.equal(chislitlx(1.5, 'шоссе'), '1,5 шоссе');
	});
};
