'use strict';
// Тесты: Number.prototype.sin и cos.

module.exports = function (QUnit) {
    QUnit.module('Number: sin, cos (lib/number_math.js)');

    QUnit.test('Number.prototype.sin / cos', function (assert) {
        assert.ok(Math.abs((0).sin()) < 1e-10, 'sin(0) = 0');
        assert.ok(Math.abs((Math.PI / 2).sin() - 1) < 1e-10, 'sin(π/2) = 1');
        assert.ok(Math.abs((0).cos() - 1) < 1e-10, 'cos(0) = 1');
        assert.ok(Math.abs((Math.PI).cos() + 1) < 1e-10, 'cos(π) = -1');
    });
};
