'use strict';
// Тесты: String.prototype.deleteLast.

module.exports = function (QUnit) {
    QUnit.module('String: deleteLast (src/chaslib/String_generic.js)');

    QUnit.test('String.prototype.deleteLast', function (assert) {
        assert.equal('hello'.deleteLast(1), 'hell', 'удалить 1 с конца');
        assert.equal('hello'.deleteLast(3), 'he', 'удалить 3 с конца');
    });
};
