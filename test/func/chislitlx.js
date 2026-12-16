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

    QUnit.test('chislitlx, винительный одушевлённого: составные на два, три, четыре — как именительный', function (assert) {
        // Норма — «принял двадцать два студента», а не «двадцати двух студентов»:
        // у составного числительного родительный винительного не бывает
        assert.equal(chislitlx(22, 'студент', 'v'), '22 студента', 'двадцать два студента');
        assert.equal(chislitlx(33, 'студент', 'v'), '33 студента', 'тридцать три студента');
        assert.equal(chislitlx(104, 'студент', 'v'), '104 студента', 'сто четыре студента');
        assert.equal(chislitlx(22, 'ёж', 'v'), '22 ежа', 'двадцать два ежа');
    });

    QUnit.test('chislitlx, винительный неодушевлённого и другие падежи — без изменений', function (assert) {
        assert.equal(chislitlx(2, 'рубль', 'v'), '2 рубля', 'заплатил два рубля');
        assert.equal(chislitlx(3, 'задача', 'v'), '3 задачи', 'решил три задачи');
        assert.equal(chislitlx(2, 'студент'), '2 студента', 'именительный');
        assert.equal(chislitlx(2, 'студент', 'r'), '2 студентов', 'родительный');
        assert.equal(chislitlx(2, 'студент', 'd'), '2 студентам', 'дательный');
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

    QUnit.test('chislitlx: число строкой — как число', function (assert) {
        // Шаблоны передают и строку: chislitlx(`${N}`, `месяц`) (509583 из #3201)
        assert.equal(chislitlx('6', 'месяц'), '6 месяцев', 'целое строкой, именительный');
        assert.equal(chislitlx('21', 'месяц', 'r'), '21 месяца', 'целое строкой, родительный');
        assert.equal(chislitlx('3', 'студент', 'v'), '3 студентов', 'целое строкой, винительный одушевлённого');
        assert.equal(chislitlx('2.5', 'метр', 'd'), '2,5 метра', 'дробное строкой — родительный единственного');
    });
};
