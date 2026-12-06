'use strict';
// Тесты: String.prototype.reverse.

module.exports = function (QUnit) {
    QUnit.module('String: reverse (src/chaslib/String_generic.js)');

    QUnit.test('String.prototype.reverse', function (assert) {
        assert.equal('hello'.reverse(), 'olleh', 'hello → olleh');
        assert.equal(''.reverse(), '', 'пустая строка');
    });
};
