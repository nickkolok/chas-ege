'use strict';

module.exports = function(QUnit) {
	QUnit.module('Az.js — локальная морфология');

	QUnit.test('Курируемый словарь lx выше Az.js', function(assert) {
		// Az.js даёт «учители» (книжная форма), в lx — «учителя»
		assert.equal(sklonlxkand('учитель').im, 'учителя');
		// В lx счётная форма «человек» стоит в rm
		assert.equal(sklonlxkand('человек').rm, 'человек');
		assert.equal(chislitlx(1, 'человек'), '1 человек');
		assert.equal(chislitlx(24, 'человек'), '24 человека');
		assert.equal(chislitlx(11, 'человек'), '11 человек');
		const saved = lx['сын'];
		try {
			lx['сын'] = Object.assign({}, saved, {rm: 'проверка'});
			assert.equal(sklonlxkand('сын').rm, 'проверка', 'статья lx, а не Az.js');
		} finally {
			lx['сын'] = saved;
		}
	});

	QUnit.test('Слова не из lx — из Az.js, со счётной формой', function(assert) {
		assert.equal(chislitlx(5, 'год'), '5 лет');
		assert.equal(chislitlx(2, 'год'), '2 года');
		assert.equal(sklonlxkand('год').rm, 'годов');
		const saved = lx['человек'];
		try {
			delete lx['человек'];
			assert.equal(sklonlxkand('человек').rm, 'людей');
			assert.equal(chislitlx(5, 'человек'), '5 человек');
			assert.equal(chislitlx(24, 'человек'), '24 человека');
		} finally {
			lx['человек'] = saved;
		}
	});

	QUnit.test('Смена основы у слов не из lx', function(assert) {
		assert.equal(sklonlxkand('котёнок').tm, 'котятами');
		assert.equal(chislitlx(5, 'котёнок'), '5 котят');
		assert.equal(sklonlxkand('брелок').re, 'брелока');
	});

	QUnit.test('Словосочетания остаются в старом словаре', function(assert) {
		assert.equal(sklonlxkand('населённый пункт').re, 'населённого пункта');
	});
};
