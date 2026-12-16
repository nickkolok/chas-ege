'use strict';
// Тест: isOwnPr (dev/silentpr.js) — к своему PR silentpr не заводится: автор PR — владелец своего форка.

const { isOwnPr } = require('../../dev/silentpr.js');

module.exports = function (QUnit) {
	QUnit.module('silentpr: isOwnPr (dev/silentpr.js)');

	QUnit.test('Автор совпадает с ником форка (регистр не важен) — свой', function (assert) {
		assert.strictEqual(isOwnPr('chas-ege-ellariya', 'chas-ege-ellariya'), true);
		assert.strictEqual(isOwnPr('SugarHedgehog', 'sugarhedgehog'), true);
	});

	QUnit.test('Другой автор или ник форка неизвестен — не свой', function (assert) {
		assert.strictEqual(isOwnPr('SugarHedgehog', 'chas-ege-ellariya'), false);
		assert.strictEqual(isOwnPr('SugarHedgehog', null), false);
		assert.strictEqual(isOwnPr(undefined, 'chas-ege-ellariya'), false);
	});
};
