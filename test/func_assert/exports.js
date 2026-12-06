'use strict';
// Тесты: функции lib/func_assert.js доступны в node.

module.exports = function (QUnit) {
    QUnit.module('func_assert: экспорт (lib/func_assert.js)');

    QUnit.test('все функции lib/func_assert.js доступны в node', function (assert) {
        [
            'retryWhileUndefined', 'retryWhileError', 'genAssert', 'genAssertNonempty',
            'genAssertDecimalPlaces', 'genAssertZ1000', 'genAssertAlmostInteger', 'genAssertIrreducible',
            'genAssertSaneDecomposition', 'genAssertGraphIntersectsPointWithNeighborhood',
        ].forEach(function (name) {
            assert.equal(typeof global[name], 'function', name + ' экспортирована в global');
        });
        assert.equal(retryWhileError(function () { return 42; }, 1), 42, 'retryWhileError вызывается');
        assert.throws(function () {
            genAssertAlmostInteger(1.5, 'Не целое');
        }, /Не целое/, 'genAssertAlmostInteger вызывается');
    });
};
