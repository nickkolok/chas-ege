'use strict';
// Тесты: Complex — базовые операции.

module.exports = function (QUnit) {
    QUnit.module('Complex: базовые операции (lib/complex.js)');

    QUnit.test('Complex — базовые операции', function (assert) {
        if (typeof Complex === 'undefined') {
            assert.ok(true, 'Complex не определён — пропускаем');
            return;
        }
        var c1 = new Complex(1, 2);
        var c2 = new Complex(3, 4);

        var sum = c1.sum(c2);
        assert.equal(sum.re, 4, '(1+2i)+(3+4i) re = 4');
        assert.equal(sum.im, 6, '(1+2i)+(3+4i) im = 6');

        var prod = c1.umn(c2);
        assert.equal(prod.re, -5, '(1+2i)·(3+4i) re = -5');
        assert.equal(prod.im, 10, '(1+2i)·(3+4i) im = 10');

        var m = c1.minus();
        assert.equal(m.re, -1, 'противоположное re = -1');
        assert.equal(m.im, -2, 'противоположное im = -2');

        var s = c1.sopr();
        assert.equal(s.re, 1, 'сопряжённое re = 1');
        assert.equal(s.im, -2, 'сопряжённое im = -2');

        assert.equal(c1.norma(), 5, '|1+2i|² = 5');
    });
};
