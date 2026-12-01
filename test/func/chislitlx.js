'use strict';
// Тесты: chislitlx: отрицательные числа.

module.exports = function (QUnit) {
    QUnit.module('func: chislitlx — отрицательные числа (lib/func.js)');

    QUnit.test('chislitlx: отрицательное число с существительным', function (assert) {
        assert.equal(chislitlx(-4, 'день'), '-4 дня', '-4 дня');
        assert.equal(chislitlx(-21, 'день'), '-21 день', '-21 день');
        assert.equal(chislitlx(-5, 'день'), '-5 дней', '-5 дней');
        assert.equal(chislitlx(-12.6, 'день'), '-12,6 дня', '-12,6 дня');
        assert.equal(chislitlx(21, 'день'), '21 день', '21 день (положительное не затронуто)');
    });
};
