'use strict';
// Тесты: Array.prototype.production.

module.exports = function (QUnit) {
    QUnit.module('Array: production (lib/array.js)');

    QUnit.test('Array.prototype.production', function (assert) {
        assert.equal([1, 2, 3].production(), 6, 'production [1,2,3] = 6');
        assert.equal([].production(), 1, 'production [] = 1');
        assert.equal([1, 2, 0, 4].production(), 0, 'production с нулём = 0');
    });
};
