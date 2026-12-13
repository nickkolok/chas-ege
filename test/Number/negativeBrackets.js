'use strict';
// Тесты: Number.prototype.negativeBrackets.

module.exports = function (QUnit) {
    QUnit.module('Number: negativeBrackets (lib/number.js)');

    QUnit.test('Number.prototype.negativeBrackets', function (assert) {
        assert.equal((-5).negativeBrackets(), '(-5)', '-5 → (-5)');
        assert.equal((5).negativeBrackets(), '5', '5 → 5');
    });
};
