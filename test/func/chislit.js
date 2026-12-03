'use strict';
// Тесты: chislit: отрицательные числа.

module.exports = function (QUnit) {
    QUnit.module('func: chislit — отрицательные числа (lib/func.js)');

    QUnit.test('chislit: форма слова выбирается по модулю числа', function (assert) {
        assert.equal(chislit(-4, 'день', 'дня', 'дней'), 'дня', '-4 → дня');
        assert.equal(chislit(-21, 'день', 'дня', 'дней'), 'день', '-21 → день');
        assert.equal(chislit(-22, 'день', 'дня', 'дней'), 'дня', '-22 → дня');
        assert.equal(chislit(-5, 'день', 'дня', 'дней'), 'дней', '-5 → дней');
        assert.equal(chislit(-11, 'день', 'дня', 'дней'), 'дней', '-11 → дней');
        assert.equal(chislit(-101, 'день', 'дня', 'дней'), 'день', '-101 → день');
        assert.equal(chislit(-100, 'день', 'дня', 'дней'), 'дней', '-100 → дней');
        assert.equal(chislit(-1.5, 'день', 'дня', 'дней'), 'дня', '-1,5 → дня (дробное)');
    });

    QUnit.test('chislit: положительные числа не затронуты', function (assert) {
        assert.equal(chislit(4, 'день', 'дня', 'дней'), 'дня', '4 → дня');
        assert.equal(chislit(21, 'день', 'дня', 'дней'), 'день', '21 → день');
        assert.equal(chislit(5, 'день', 'дня', 'дней'), 'дней', '5 → дней');
        assert.equal(chislit(11, 'день', 'дня', 'дней'), 'дней', '11 → дней');
    });
};
