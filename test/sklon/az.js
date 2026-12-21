'use strict';

module.exports = function(QUnit) {
	QUnit.module('Az.js — локальная морфология');

	QUnit.test('Счётные формы и обычный родительный без подмены lx', function(assert) {
		const saved = lx['человек'];
		try {
			lx['человек'] = {ie: 'ошибка', re: 'ошибка', rm: 'ошибка'};
			assert.equal(sklonlxkand('человек').rm, 'людей');
			assert.equal(chislitlx(1, 'человек'), '1 человек');
			assert.equal(chislitlx(24, 'человек'), '24 человека');
			assert.equal(chislitlx(11, 'человек'), '11 человек');
			assert.equal(lx['человек'].rm, 'ошибка');
		} finally {
			lx['человек'] = saved;
		}
		assert.equal(chislitlx(5, 'год'), '5 лет');
	});

	QUnit.test('Полные формы и смена основы', function(assert) {
		assert.equal(chislitlx(6, 'месяц'), '6 месяцев');
		assert.equal(sklonlxkand('сын').rm, 'сыновей');
		assert.equal(sklonlxkand('котёнок').tm, 'котятами');
		assert.equal(chislitlx(5, 'котёнок'), '5 котят');
	});

	QUnit.test('Словосочетания остаются в старом словаре', function(assert) {
		assert.equal(sklonlxkand('населённый пункт').re, 'населённого пункта');
	});
};
