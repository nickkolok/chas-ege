'use strict';
// Тесты: parallelepipedVertices — проекция параллелепипеда.

const canvasLib = require('../helpers/canvasLib.js');

module.exports = function (QUnit) {
    QUnit.module('Canvas: parallelepipedVertices (lib/canvas.js)');

    function assertVertexClose(assert, actual, expected, message) {
        assert.ok(Math.abs(actual[0] - expected[0]) < 1e-12 && Math.abs(actual[1] - expected[1]) < 1e-12,
            message + ': ожидалось [' + expected + '], получено [' + actual + ']');
    }

    QUnit.test('parallelepipedVertices: глубина уходит на depth*cos(angle) вправо и depth/2 вверх', function (assert) {
        var v = canvasLib.parallelepipedVertices({ width: 3, height: 5, depth: 2, angle: Math.PI / 4 });
        var dx = Math.SQRT2, dy = 1;
        assert.equal(v.length, 8, 'восемь вершин');
        assertVertexClose(assert, v[5], [0, 0], 'передняя нижняя левая - начало координат');
        assertVertexClose(assert, v[6], [3, 0], 'передняя нижняя правая');
        assertVertexClose(assert, v[1], [0, 5], 'передняя верхняя левая');
        assertVertexClose(assert, v[2], [3, 5], 'передняя верхняя правая');
        assertVertexClose(assert, v[4], [dx, dy], 'задняя нижняя левая');
        assertVertexClose(assert, v[0], [dx, 5 + dy], 'задняя верхняя левая');
        assertVertexClose(assert, v[7], [3 + dx, dy], 'задняя нижняя правая');
        assertVertexClose(assert, v[3], [3 + dx, 5 + dy], 'задняя верхняя правая');
    });

    QUnit.test('parallelepipedVertices: угол нормализуется, как в drawParallelepiped', function (assert) {
        var expected = [2 * Math.cos(Math.PI / 6), 1];
        assertVertexClose(assert, canvasLib.parallelepipedVertices({ width: 1, height: 1, depth: 2 })[4],
            expected, 'без угла - π/6');
        assertVertexClose(assert, canvasLib.parallelepipedVertices({ width: 1, height: 1, depth: 2, angle: Math.PI / 2 })[4],
            expected, 'π/2 заменяется на π/6');
        assertVertexClose(assert, canvasLib.parallelepipedVertices({ width: 1, height: 1, depth: 2, angle: Math.PI + Math.PI / 6 })[4],
            expected, 'угол больше π уменьшается на π');
    });

    QUnit.test('parallelepipedVertices и parallelepipedSize не меняют переданный объект', function (assert) {
        var box = { width: 3, height: 5, depth: 2, angle: 40 };
        canvasLib.parallelepipedVertices(box);
        canvasLib.parallelepipedSize(box);
        assert.equal(box.angle, 40, 'угол остался как был');
        var noAngle = { width: 3, height: 5, depth: 2 };
        canvasLib.parallelepipedSize(noAngle);
        assert.ok(!('angle' in noAngle), 'угол не дописан');
    });
};
