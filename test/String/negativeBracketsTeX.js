'use strict';
// Тесты: String.prototype.negativeBracketsTeX.

module.exports = function (QUnit) {
    QUnit.module('String: negativeBracketsTeX (src/chaslib/String_tex.js)');

    QUnit.test('String.prototype.negativeBracketsTeX', function (assert) {
        assert.equal('-5'.negativeBracketsTeX(), '\\left(-5\\right)', '-5 → скобки');
        assert.equal('5'.negativeBracketsTeX(), '5', '5 → без скобок');
    });
};
