'use strict';
// Тесты: chislitlx (lib/func.js): отрицательные числа; винительный одушевлённых при 2, 3, 4.

module.exports = function (QUnit) {
    QUnit.module('func: chislitlx — отрицательные числа (lib/func.js)');

    QUnit.test('chislitlx: отрицательное число с существительным', function (assert) {
        assert.equal(chislitlx(-4, 'день'), '-4 дня', '-4 дня');
        assert.equal(chislitlx(-21, 'день'), '-21 день', '-21 день');
        assert.equal(chislitlx(-5, 'день'), '-5 дней', '-5 дней');
        assert.equal(chislitlx(-12.6, 'день'), '-12,6 дня', '-12,6 дня');
        assert.equal(chislitlx(21, 'день'), '21 день', '21 день (положительное не затронуто)');
    });

    QUnit.test('chislitlx, винительный одушевлённого: ровно 2, 3, 4 — как родительный (двух студентов)', function (assert) {
        assert.equal(chislitlx(1, 'студент', 'v'), '1 студента', 'одного студента');
        assert.equal(chislitlx(2, 'студент', 'v'), '2 студентов', 'двух студентов');
        assert.equal(chislitlx(3, 'студент', 'v'), '3 студентов', 'трёх студентов');
        assert.equal(chislitlx(4, 'студент', 'v'), '4 студентов', 'четырёх студентов');
        assert.equal(chislitlx(5, 'студент', 'v'), '5 студентов', 'пять студентов');
        assert.equal(chislitlx(21, 'студент', 'v'), '21 студента', 'двадцать одного студента');
        assert.equal(chislitlx(1.5, 'студент', 'v'), '1,5 студента', 'полтора студента');
        assert.equal(chislitlx(2, 'студент', 'v$'), '$ 2 $ студентов', 'с формулой');
        assert.equal((3).chislitlx('студент', 'v'), '3 студентов', 'Number.prototype.chislitlx');
    });

    QUnit.test('chislitlx, винительный неодушевлённого и другие падежи — без изменений', function (assert) {
        assert.equal(chislitlx(2, 'рубль', 'v'), '2 рубля', 'заплатил два рубля');
        assert.equal(chislitlx(3, 'задача', 'v'), '3 задачи', 'решил три задачи');
        assert.equal(chislitlx(2, 'студент'), '2 студента', 'именительный');
        assert.equal(chislitlx(2, 'студент', 'r'), '2 студентов', 'родительный');
        assert.equal(chislitlx(2, 'студент', 'd'), '2 студентам', 'дательный');
    });
};
