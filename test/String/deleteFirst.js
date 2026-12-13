'use strict';
// Тесты: String.prototype.deleteFirst.

module.exports = function (QUnit) {
    QUnit.module('String: deleteFirst (src/chaslib/String_generic.js)');

    QUnit.test('String.prototype.deleteFirst', function (assert) {
        assert.equal('hello'.deleteFirst(1), 'ello', 'удалить 1 символ');
        assert.equal('hello'.deleteFirst(3), 'lo', 'удалить 3 символа');
        assert.equal(''.deleteFirst(1), '', 'из пустой строки');
    });
};
