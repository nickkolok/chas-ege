'use strict';
// Тест: isGraphicalSequence из lib/graph.js.
// Функция выставлена в global блоком try { global... } в конце lib/graph.js,
// поэтому в npm test она доступна напрямую; заодно проверяется, что файл попал в бандл.

module.exports = function registerIsGraphicalSequenceTests(QUnit) {
    QUnit.module('graph: isGraphicalSequence (lib/graph.js)');

    QUnit.test('пустой набор степеней реализуем', function (assert) {
        assert.strictEqual(isGraphicalSequence([]), true);
    });

    QUnit.test('все нулевые степени реализуемы', function (assert) {
        assert.strictEqual(isGraphicalSequence([0, 0, 0]), true);
    });

    QUnit.test('треугольник [2, 2, 2] реализуем', function (assert) {
        assert.strictEqual(isGraphicalSequence([2, 2, 2]), true);
    });

    QUnit.test('звезда [3, 1, 1, 1] реализуема', function (assert) {
        assert.strictEqual(isGraphicalSequence([3, 1, 1, 1]), true);
    });

    QUnit.test('нечётная сумма степеней нереализуема: [1, 1, 1]', function (assert) {
        assert.strictEqual(isGraphicalSequence([1, 1, 1]), false);
    });

    QUnit.test('степень больше числа остальных вершин нереализуема: [4, 1, 1, 1]', function (assert) {
        assert.strictEqual(isGraphicalSequence([4, 1, 1, 1]), false);
    });

    QUnit.test('чётная сумма, но набор нереализуем: [3, 3, 1, 1]', function (assert) {
        assert.strictEqual(isGraphicalSequence([3, 3, 1, 1]), false);
    });

    QUnit.test('набор из шаблона 226107: [6, 6, 6, 6, 3, 3, 3, 3, 3, 3] реализуем', function (assert) {
        assert.strictEqual(isGraphicalSequence([6, 6, 6, 6, 3, 3, 3, 3, 3, 3]), true);
    });

    QUnit.test('входной массив не изменяется', function (assert) {
        const degrees = [6, 6, 6, 6, 3, 3, 3, 3, 3, 3];
        isGraphicalSequence(degrees);
        assert.deepEqual(degrees, [6, 6, 6, 6, 3, 3, 3, 3, 3, 3]);
    });
};
