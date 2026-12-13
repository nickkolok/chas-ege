'use strict';
// Тесты: Array.prototype.veclength.

module.exports = function (QUnit) {
    QUnit.module('Array: veclength (lib/array.js)');

    QUnit.test('Array.prototype.veclength', function (assert) {
        assert.equal([3, 4].veclength(), 5, '|[3,4]| = 5');
        assert.equal([0, 0].veclength(), 0, '|[0,0]| = 0');
        assert.equal([1, 2, 2].veclength(), 3, '|[1,2,2]| = 3 (3D)');
        assert.equal([-3, -4].veclength(), 5, '|[-3,-4]| = 5');
    });
};
