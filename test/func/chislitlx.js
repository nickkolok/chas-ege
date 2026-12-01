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

    QUnit.module('func: chislitlx — дробные числа (lib/func.js)');

    QUnit.test('chislitlx: дробное число — родительный единственного во всех падежах', function (assert) {
        assert.equal(chislitlx(1.5, 'метр'), '1,5 метра', 'именительный');
        assert.equal(chislitlx(1.5, 'метр', 'r'), '1,5 метра', 'родительный');
        assert.equal(chislitlx(478.59, 'метр', 'd'), '478,59 метра', 'дательный: равна 478,59 метра');
        assert.equal(chislitlx(1.5, 'метр', 'v'), '1,5 метра', 'винительный');
        assert.equal(chislitlx(1.5, 'метр', 't'), '1,5 метра', 'творительный');
        assert.equal(chislitlx(1.5, 'метр', 'p'), '1,5 метра', 'предложный');
        assert.equal(chislitlx(58.2, 'секунда', 'd'), '58,2 секунды', 'дательный: равно 58,2 секунды');
        assert.equal(chislitlx(2.5, 'населённый пункт'), '2,5 населённого пункта', 'счётная форма r2 при дробном не используется');
        assert.equal(chislitlx(2, 'метр', 'd'), '2 метрам', 'целое не затронуто');
        assert.equal(chislitlx(21, 'метр', 'd'), '21 метру', 'целое не затронуто');
        assert.equal(chislitlx(5, 'метр', 'd'), '5 метрам', 'целое не затронуто');
    });

};
