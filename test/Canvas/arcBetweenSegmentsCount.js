'use strict';
// Тесты: ctx.arcBetweenSegmentsCount.

module.exports = function (QUnit) {
    QUnit.module('Canvas: arcBetweenSegmentsCount (lib/canvas.js)');

    QUnit.test('ctx.arcBetweenSegmentsCount пробрасывает массив точек без изменений', function (assert) {
        var calls = [];
        var ctx = {
            arcBetweenSegments: function (coordinates, radius) { calls.push([coordinates, radius]); },
        };
        var points = [{ x: 1, y: 2 }, { x: 3, y: 4 }, { x: 5, y: 6 }];
        CanvasRenderingContext2D.prototype.arcBetweenSegmentsCount.call(ctx, points, 20, 2);
        assert.deepEqual(calls, [[points, 20], [points, 25]], 'точки уходят в arcBetweenSegments как есть, шаг радиуса 5');
    });
};
