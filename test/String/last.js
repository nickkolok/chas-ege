'use strict';
// Тесты: String.prototype.last.

module.exports = function (QUnit) {
    QUnit.module('String: last (src/chaslib/String_generic.js)');

    QUnit.test('String.prototype.last', function (assert) {
        assert.equal('hello'.last(), 'o', 'последний символ');
        assert.equal(''.last(), undefined, 'из пустой строки');
    });
};
