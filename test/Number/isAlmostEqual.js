'use strict';
// Тесты: Number.prototype.isAlmostEqual.

module.exports = function (QUnit) {
    QUnit.module('Number: isAlmostEqual (lib/number.js)');

    QUnit.test('Number.prototype.isAlmostEqual', function (assert) {
        assert.strictEqual((5).isAlmostEqual(5.00000000001,1/1024/1024), true, '5 ≈ 5.00000000001');
        assert.strictEqual((5).isAlmostEqual(5.1), false, '5 ≉ 5.1');
    });
};
