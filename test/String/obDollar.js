'use strict';
// Тесты: String.prototype.ob$.

module.exports = function (QUnit) {
    QUnit.module('String: ob$ (src/chaslib/String_tex.js)');

    QUnit.test('String.prototype.ob$', function (assert) {
        assert.equal('x'.ob$(), '$x$', 'обёртка в $');
        assert.equal(''.ob$(), '$$', 'пустая строка');
    });
};
