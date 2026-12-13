'use strict';
// Тесты: Array.prototype.soed.

module.exports = function (QUnit) {
    QUnit.module('Array: soed (lib/array.js)');

    QUnit.test('Array.prototype.soed (склеивание)', function (assert) {
        assert.equal(['a', 'b', 'c'].soed(), 'abc', 'soed строк');
        assert.equal([1, 2, 3].soed(), '123', 'soed чисел');
        assert.equal([].soed(), '', 'soed пустого');
    });
};
