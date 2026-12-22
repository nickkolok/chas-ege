'use strict';
// Тест: Number.prototype.withoutFalsePrecision из lib/number.js — ложная точность у больших чисел.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('Number: withoutFalsePrecision — большие числа (lib/number.js)');

    QUnit.test('withoutFalsePrecision: ложная точность у больших чисел', function (assert) {
        // У больших чисел погрешность больше 1e-10: округления до 10 знаков после запятой не хватает
        assert.strictEqual((1039.2304845413262).pow(2).withoutFalsePrecision(), 1080000, '(600√3)² → 1080000');
        assert.strictEqual((42187499.99999999).withoutFalsePrecision(), 42187500, '42187499.99999999 → 42187500');
        assert.strictEqual((1234567.123456789).withoutFalsePrecision(), 1234567.123456789, 'значащие цифры не теряются');
        assert.strictEqual((0.0000000001).withoutFalsePrecision(), 0.0000000001, 'малое число не обнуляется');
        assert.equal((1039.2304845413262).pow(2).texsqrtfrac(4), (4320000).texsqrtfrac(4), 'texsqrtfrac: как у точного 27k⁴ при k=20');
        assert.equal((1039.2304845413262).pow(2).texsqrtfrac(4), '600\\sqrt{3}', 'площадь ромба со стороной 20√3 и углом 60°');
    });
};
