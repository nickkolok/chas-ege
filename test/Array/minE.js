'use strict';
// Тесты: Array.prototype.minE и maxE.

module.exports = function (QUnit) {
    QUnit.module('Array: minE, maxE (lib/array_general.js)');

    QUnit.test('Array.prototype.minE / maxE', function (assert) {
        assert.equal([3, 1, 2].minE(), 1, 'minE = 1');
        assert.equal([3, 1, 2].maxE(), 3, 'maxE = 3');
    });
};
