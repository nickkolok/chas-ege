'use strict';
// Тест: Number.prototype.texsqrtfrac из lib/number.js, ноль.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): метод висит на Number.prototype.

module.exports = function registerTexsqrtfracTests(QUnit) {
    QUnit.module('Number: texsqrtfrac (lib/number.js)');

    QUnit.test('Number.prototype.texsqrtfrac (ноль)', function (assert) {
        // Ноль — '0', а не \frac{0}{…}. Строгость бандла этим тестом не проверить:
        // с 9879f54c0 texsqrtfrac и на объекте Number нуля даёт '0', так что тест
        // проходит и в нестриктовом бандле. Строгость — в test/Bundle/useStrict.js.
        assert.strictEqual((0).texsqrtfrac(4), '0', '(0).texsqrtfrac(4) = "0"');
        assert.strictEqual((0).texsqrtfrac(1), '0', '(0).texsqrtfrac(1) = "0"');
    });
};
