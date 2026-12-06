'use strict';
// Тест: Number.prototype.texsqrtfrac из lib/number.js: ноль, знаменатель 1.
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

    QUnit.test('texsqrtfrac: знаменатель 1 не пишется', function (assert) {
        assert.equal((3).texsqrtfrac(1), '\\sqrt{3}', '√3, а не \\frac{\\sqrt{3}}{1}');
        assert.equal((36).texsqrtfrac(1), '6', '6, а не \\frac{6}{1}');
        assert.equal((2.9999999999999996).texsqrtfrac(1), '\\sqrt{3}', 'tg² 60°, посчитанный в плавающей точке');
        assert.equal((0.75).texsqrtfrac(1), '\\frac{\\sqrt{3}}{2}', 'дробь — как раньше');
        assert.equal((12).texsqrtfrac(5), '\\frac{2\\sqrt{15}}{5}', 'дробь — как раньше');
    });
};
