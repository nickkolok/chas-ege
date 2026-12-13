'use strict';
// Тесты: Number.prototype.fct.

module.exports = function (QUnit) {
    QUnit.module('Number: fct (lib/number.js)');

    QUnit.test('Number.prototype.fct (факториал)', function (assert) {
        assert.equal((0).fct(), 1, '0! = 1');
        assert.equal((1).fct(), 1, '1! = 1');
        assert.equal((5).fct(), 120, '5! = 120');
    });
};
