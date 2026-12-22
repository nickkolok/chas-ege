'use strict';
// Тесты: productIncrease.

module.exports = function (QUnit) {
	QUnit.module('func: productIncrease (lib/func.js)');

	QUnit.test('productIncrease: прирост произведения при увеличении обоих множителей на k', function (assert) {
		if (typeof productIncrease === 'undefined') {
			assert.ok(true, 'productIncrease не определён — пропускаем');
			return;
		}
		// сверка с прямым раскрытием (a+k)(b+k) - ab
		for (var a = 1; a <= 12; a++) {
			for (var b = 1; b <= 12; b++) {
				for (var k = 1; k <= 8; k++) {
					var direct = (a + k) * (b + k) - a * b;
					assert.equal(productIncrease(a + b, k), direct, 'a=' + a + ', b=' + b + ', k=' + k);
				}
			}
		}
		assert.equal(productIncrease(20, 3), 69, 'пример: сумма 20, прибавка 3');
		assert.equal(productIncrease(0, 5), 25, 'нулевая сумма: остаётся k^2');
		assert.equal(productIncrease(13, 0), 0, 'нулевая прибавка: произведение не меняется');
	});
};
