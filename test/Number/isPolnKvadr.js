'use strict';
// Тесты: Number.prototype.isPolnKvadr.

module.exports = function (QUnit) {
    QUnit.module('Number: isPolnKvadr (lib/number.js)');

    QUnit.test('Number.prototype.isPolnKvadr (полный квадрат)', function (assert) {
        assert.strictEqual((4).isPolnKvadr(), true, '4 = 2²');
        assert.strictEqual((9).isPolnKvadr(), true, '9 = 3²');
        assert.strictEqual((0).isPolnKvadr(), true, '0 = 0²');
        assert.strictEqual((5).isPolnKvadr(), false, '5 — не квадрат');
    });
};
