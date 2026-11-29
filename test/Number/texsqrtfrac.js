'use strict';
// Тест: Number.prototype.texsqrtfrac из lib/number.js, ноль.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): метод висит на Number.prototype.

module.exports = function registerTexsqrtfracTests(QUnit) {
    QUnit.module('Number: texsqrtfrac (lib/number.js)');

    QUnit.test('Number.prototype.texsqrtfrac (ноль)', function (assert) {
        // Регрессия строгости склеенного бандла: в нестриктовом chas-lib.js
        // this у метода — объект Number, проверка this === 0 не срабатывает,
        // и вместо раннего возврата '0' считается \frac{0}{…}.
        assert.strictEqual((0).texsqrtfrac(4), '0', '(0).texsqrtfrac(4) = "0"');
        assert.strictEqual((0).texsqrtfrac(1), '0', '(0).texsqrtfrac(1) = "0"');
    });
};
