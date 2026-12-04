'use strict';
// Тесты: Number.prototype.floor.

module.exports = function (QUnit) {
    QUnit.module('Number: floor (lib/number_math.js)');

    QUnit.test('Number.prototype.floor', function (assert) {
        assert.equal((3.7).floor(), 3, 'floor(3.7) = 3');
        assert.equal((-3.2).floor(), -4, 'floor(-3.2) = -4');
        assert.equal((5).floor(), 5, 'floor(5) = 5');
    });
};
