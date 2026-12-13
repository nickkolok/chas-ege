'use strict';
// Тесты: segmentsFromConnectionMatrix — рёбра матрицы смежности.

module.exports = function (QUnit) {
    QUnit.module('func: segmentsFromConnectionMatrix (lib/func.js)');

    QUnit.test('segmentsFromConnectionMatrix: рёбра в формате drawFigure', function (assert) {
        var points = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 2, y: 2 }];
        var segments = segmentsFromConnectionMatrix(points, [[1], [1, 1], [1, 1]]);
        assert.deepEqual(segments, [
            [points[1], points[0]],
            [points[2], points[0]],
            [points[2], points[1]],
            [points[3], points[0]],
            [points[3], points[1]],
        ], 'строка i — рёбра из points[i+1] в points[j], «рваные» строки допустимы');
        assert.deepEqual(segmentsFromConnectionMatrix(points, [[0], [0, 0], [0, 0]]), [], 'нулевая матрица — рёбер нет');
        assert.deepEqual(segmentsFromConnectionMatrix(points, [[[4, 2]]]), [[points[1], points[0]]], 'пунктирное ребро — тоже ребро');
    });
};
