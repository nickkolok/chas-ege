'use strict';
// Тесты: drawParallelepiped.

const canvasLib = require('../helpers/canvasLib.js');

module.exports = function (QUnit) {
    QUnit.module('Canvas: drawParallelepiped (lib/canvas.js)');

    function assertVertexClose(assert, actual, expected, message) {
        assert.ok(Math.abs(actual[0] - expected[0]) < 1e-12 && Math.abs(actual[1] - expected[1]) < 1e-12,
            message + ': ожидалось [' + expected + '], получено [' + actual + ']');
    }

    QUnit.test('drawParallelepiped по-прежнему записывает нормализованный угол в o', function (assert) {
        var ctx = { setLineDash: function () {}, drawLine: function () {} };
        var box = { width: 3, height: 5, depth: 2, angle: 40, strokeStyle: '#000000', diagonalStrokeStyle: '#000000' };
        canvasLib.CanvasRenderingContext2D.prototype.drawParallelepiped.call(ctx, box);
        assert.ok(Math.abs(box.angle - (40 - 12 * Math.PI)) < 1e-12, '40 → 40 - 12π');
        assert.equal(canvasLib.parallelepipedAngle(undefined), Math.PI / 6, 'без угла - π/6');
    });

    QUnit.test('drawParallelepiped рисует рёбра между теми же вершинами', function (assert) {
        var v = canvasLib.parallelepipedVertices({ width: 3, height: 5, depth: 2, angle: Math.PI / 4 })
            .map(function (p) { return [p[0], p[1]]; });
        var edges = [[5, 1], [6, 2], [5, 6], [1, 2], [1, 0], [2, 3], [5, 4], [6, 7], [4, 0], [7, 3], [4, 7], [0, 3]];
        var lines = [], dashes = [], current = [];
        var ctx = {
            strokeStyle: '',
            setLineDash: function (d) { current = d.slice(); },
            drawLine: function (x1, y1, x2, y2) {
                lines.push([x1, y1, x2, y2]);
                dashes.push(current);
            },
        };
        canvasLib.CanvasRenderingContext2D.prototype.drawParallelepiped.call(ctx, {
            width: 3, height: 5, depth: 2, angle: Math.PI / 4,
            strokeStyle: '#000000', diagonalStrokeStyle: '#000000',
        }, [6, 8, 10], false, [6, 4]);
        assert.equal(lines.length, edges.length, 'нарисовано 12 рёбер');
        edges.forEach(function (e, i) {
            assertVertexClose(assert, [lines[i][0], lines[i][1]], v[e[0]], 'ребро ' + i + ', начало');
            assertVertexClose(assert, [lines[i][2], lines[i][3]], v[e[1]], 'ребро ' + i + ', конец');
        });
        assert.deepEqual(dashes[6], [6, 4], 'невидимое ребро 6 - пунктиром');
        assert.deepEqual(dashes[8], [6, 4], 'невидимое ребро 8 - пунктиром');
        assert.deepEqual(dashes[10], [6, 4], 'невидимое ребро 10 - пунктиром');
        assert.deepEqual(dashes[0], [], 'видимое ребро - сплошное');
    });
};
