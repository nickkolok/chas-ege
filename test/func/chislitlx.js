'use strict';
// Тест: chislitlx (lib/func.js) — винительный падеж одушевлённых при 2, 3, 4.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): chislitlx — глобальная.

module.exports = function registerChislitlxTests(QUnit) {
    QUnit.module('func: chislitlx (lib/func.js)');

    QUnit.test('Винительный одушевлённого: ровно 2, 3, 4 — как родительный (двух студентов)', function (assert) {
        assert.equal(chislitlx(1, 'студент', 'v'), '1 студента', 'одного студента');
        assert.equal(chislitlx(2, 'студент', 'v'), '2 студентов', 'двух студентов');
        assert.equal(chislitlx(3, 'студент', 'v'), '3 студентов', 'трёх студентов');
        assert.equal(chislitlx(4, 'студент', 'v'), '4 студентов', 'четырёх студентов');
        assert.equal(chislitlx(5, 'студент', 'v'), '5 студентов', 'пять студентов');
        assert.equal(chislitlx(21, 'студент', 'v'), '21 студента', 'двадцать одного студента');
        assert.equal(chislitlx(22, 'студент', 'v'), '22 студента', 'двадцать два студента: составное — как именительный');
        assert.equal(chislitlx(104, 'студент', 'v'), '104 студента', 'сто четыре студента');
        assert.equal(chislitlx(1.5, 'студент', 'v'), '1,5 студента', 'полтора студента');
        assert.equal(chislitlx(2, 'студент', 'v$'), '$ 2 $ студентов', 'с формулой');
        assert.equal((3).chislitlx('студент', 'v'), '3 студентов', 'Number.prototype.chislitlx');
    });

    QUnit.test('Винительный неодушевлённого и другие падежи — без изменений', function (assert) {
        assert.equal(chislitlx(2, 'рубль', 'v'), '2 рубля', 'заплатил два рубля');
        assert.equal(chislitlx(3, 'задача', 'v'), '3 задачи', 'решил три задачи');
        assert.equal(chislitlx(2, 'студент'), '2 студента', 'именительный');
        assert.equal(chislitlx(2, 'студент', 'r'), '2 студентов', 'родительный');
        assert.equal(chislitlx(2, 'студент', 'd'), '2 студентам', 'дательный');
    });
};
