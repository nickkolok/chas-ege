'use strict';
// Тест: cardinalNumber — количественное числительное словами (lib/func.js, numeralize-ru).
// Первые пять тестов — случаи из #3721 (kira-dry-everywhere), где функция появилась.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('func: cardinalNumber (lib/func.js)');

    QUnit.test('cardinalNumber: формы, нужные шаблонам про жребий', function (assert) {
        assert.equal(cardinalNumber(4, 'r'), 'четырёх', 'каждому из четырёх детей');
        assert.equal(cardinalNumber(5, 'r'), 'пяти', 'каждому из пяти детей');
        assert.equal(cardinalNumber(8, 'r'), 'восьми', 'каждому из восьми детей');
    });

    QUnit.test('cardinalNumber: все падежи; по умолчанию именительный', function (assert) {
        assert.equal(cardinalNumber(5, 'i'), 'пять');
        assert.equal(cardinalNumber(5, 'r'), 'пяти');
        assert.equal(cardinalNumber(5, 'd'), 'пяти');
        assert.equal(cardinalNumber(5, 'v'), 'пять');
        assert.equal(cardinalNumber(5, 't'), 'пятью');
        assert.equal(cardinalNumber(5, 'p'), 'пяти');
        assert.equal(cardinalNumber(10), 'десять');
    });

    QUnit.test('cardinalNumber: род у единицы и двойки', function (assert) {
        assert.equal(cardinalNumber(1), 'один', 'мужской по умолчанию');
        assert.equal(cardinalNumber(1, 'i', 1), 'одна');
        assert.equal(cardinalNumber(1, 'i', 2), 'одно');
        assert.equal(cardinalNumber(1, 'r', 1), 'одной');
        assert.equal(cardinalNumber(1, 'v', 1), 'одну');
        assert.equal(cardinalNumber(2, 'i', 1), 'две', 'две подруги');
        assert.equal(cardinalNumber(2, 'v', 1), 'две');
        assert.equal(cardinalNumber(2, 'r', 1), 'двух', 'в косвенных падежах род не важен');
        assert.equal(cardinalNumber(22, 'i', 1), 'двадцать две');
    });

    QUnit.test('cardinalNumber: составные числа склоняются по частям', function (assert) {
        assert.equal(cardinalNumber(11, 'r'), 'одиннадцати');
        assert.equal(cardinalNumber(20, 'r'), 'двадцати');
        assert.equal(cardinalNumber(21), 'двадцать один');
        assert.equal(cardinalNumber(25, 'r'), 'двадцати пяти');
        assert.equal(cardinalNumber(40, 't'), 'сорока');
        assert.equal(cardinalNumber(100, 'r'), 'ста');
        assert.equal(cardinalNumber(115, 'r'), 'ста пятнадцати');
        assert.equal(cardinalNumber(200, 't'), 'двумястами');
        assert.equal(cardinalNumber(700, 'v'), 'семьсот', 'не «семисот»');
        assert.equal(cardinalNumber(999, 'r'), 'девятисот девяноста девяти');
    });

    QUnit.test('cardinalNumber: винительный — как у неодушевлённых', function (assert) {
        assert.equal(cardinalNumber(2, 'v'), 'два', 'вижу два дома');
        assert.equal(cardinalNumber(1, 'v'), 'один', 'вижу один дом');
        assert.equal(cardinalNumber(22, 'v'), 'двадцать два', 'вижу двадцать два кота');
    });

    QUnit.test('cardinalNumber: тысячи, миллионы, миллиарды, триллионы', function (assert) {
        assert.equal(cardinalNumber(1000), 'тысяча', 'не «одна тысяча»');
        assert.equal(cardinalNumber(1200, 't'), 'тысячей двумястами');
        assert.equal(cardinalNumber(1000, 'v'), 'тысячу');
        assert.equal(cardinalNumber(2000, 'r'), 'двух тысяч');
        assert.equal(cardinalNumber(5000, 'i'), 'пять тысяч');
        assert.equal(cardinalNumber(21000, 'r'), 'двадцати одной тысячи', 'тысяча — женского рода');
        assert.equal(cardinalNumber(1001000), 'миллион одна тысяча', 'единица внутри числа остаётся');
        assert.equal(cardinalNumber(2000000, 't'), 'двумя миллионами');
        assert.equal(cardinalNumber(1000000, 'p'), 'миллионе');
        assert.equal(cardinalNumber(3e9, 'p'), 'трёх миллиардах');
        assert.equal(cardinalNumber(1e12, 'r'), 'триллиона');
        assert.equal(cardinalNumber(5e12, 't'), 'пятью триллионами');
        assert.equal(cardinalNumber(1234567, 'p'),
            'миллионе двухстах тридцати четырёх тысячах пятистах шестидесяти семи');
        assert.equal(cardinalNumber(999999999999999, 'i'),
            'девятьсот девяносто девять триллионов девятьсот девяносто девять миллиардов ' +
            'девятьсот девяносто девять миллионов девятьсот девяносто девять тысяч девятьсот девяносто девять');
    });

    QUnit.test('cardinalNumber: ноль', function (assert) {
        assert.equal(cardinalNumber(0), 'ноль');
        assert.equal(cardinalNumber(0, 'r'), 'нуля');
        assert.equal(cardinalNumber(0, 't'), 'нулём');
    });

    QUnit.test('cardinalNumber: неверные аргументы — ошибка', function (assert) {
        assert.throws(function () { cardinalNumber(-5); }, /от 0 до/, 'отрицательное: пакет молча отбросил бы знак');
        assert.throws(function () { cardinalNumber(1e15); }, /от 0 до/, 'квадриллиона в пакете нет: вышло бы «один»');
        assert.throws(function () { cardinalNumber(4.5); }, /от 0 до/, 'число целое: пакет молча отбросил бы дробь');
        assert.throws(function () { cardinalNumber('4'); }, /от 0 до/, 'строка');
        assert.throws(function () { cardinalNumber(4, 'x'); }, /падеж/, 'неизвестный падеж');
        assert.throws(function () { cardinalNumber(4, 'r', 3); }, /род/, 'неизвестный род');
    });
};
