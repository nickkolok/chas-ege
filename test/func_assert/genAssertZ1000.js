'use strict';
// Тесты: genAssertZ1000.

module.exports = function (QUnit) {
    QUnit.module('func_assert: genAssertZ1000 (lib/func_assert.js)');

    QUnit.test('genAssertZ1000 ведёт себя как раньше', function (assert) {
        genAssertZ1000(0.001);
        genAssertZ1000(2);
        assert.ok(true, '0.001 и 2 подходят');
        assert.throws(function () {
            genAssertZ1000(0.0001);
        }, /не более 3 знаков/, '0.0001 - четыре знака');
        assert.throws(function () {
            genAssertZ1000(1 / 3);
        }, /не более 3 знаков/, '1/3 - бесконечная дробь');
    });
};
