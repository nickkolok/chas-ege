'use strict';
// Тесты: String.prototype.insert.

module.exports = function (QUnit) {
    QUnit.module('String: insert (src/chaslib/String_generic.js)');

    QUnit.test('String.prototype.insert', function (assert) {
        assert.equal('hello'.insert(1, 'X'), 'hXello', 'вставка в позицию 1');
        assert.equal('hello'.insert(0, 'X'), 'Xhello', 'вставка в начало');
        assert.equal('hello'.insert(5, 'X'), 'helloX', 'вставка в конец');
    });
};
