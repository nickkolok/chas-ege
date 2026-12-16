'use strict';
// Тесты: ctx.arcBetweenSegments — дуга угла и значок прямого угла.

module.exports = function (QUnit) {
    QUnit.module('Canvas: arcBetweenSegments (lib/canvas.js)');

    // Что нарисовал arcBetweenSegments для угла при вершине (0, 0) между лучами
    // под углами a и b (в радианах): 'дуга' или 'прямой' (два отрезка)
    function arcKind(a, b) {
        var calls = [];
        var ctx = {
            drawArc: function () { calls.push('дуга'); },
            drawLineAtAngle: function () { calls.push('отрезок'); },
        };
        CanvasRenderingContext2D.prototype.arcBetweenSegments.call(ctx,
            [10 * Math.cos(a), 10 * Math.sin(a), 0, 0, 10 * Math.cos(b), 10 * Math.sin(b)], 5);
        return calls.join() === 'дуга' ? 'дуга' : calls.join() === 'отрезок,отрезок' ? 'прямой' : calls.join();
    }

    // Какие вызовы рисования сделал arcBetweenSegments
    function arcBetweenSegmentsCalls(coordinates, radius, drawRightAngle) {
        var calls = [];
        var ctx = {
            drawArc: function () { calls.push(['arc'].concat(Array.prototype.slice.call(arguments))); },
            drawLineAtAngle: function () { calls.push(['line'].concat(Array.prototype.slice.call(arguments))); },
        };
        CanvasRenderingContext2D.prototype.arcBetweenSegments.call(ctx, coordinates, radius, drawRightAngle);
        return calls;
    }

    QUnit.test('arcBetweenSegments: значок прямого угла — по величине угла, а не по направлениям сторон', function (assert) {
        var deg = Math.PI / 180;
        assert.equal(arcKind(0, 90 * deg), 'прямой', 'прямой угол со сторонами по осям');
        assert.equal(arcKind(45 * deg, -45 * deg), 'прямой', 'прямой угол, повёрнутый на 45°');
        assert.equal(arcKind(170 * deg, 260 * deg), 'прямой', 'прямой угол, стороны по разные стороны от оси x');
        assert.equal(arcKind(0.2, -1.77), 'дуга', 'угол ≈113° — дуга (раньше рисовался как прямой)');
        assert.equal(arcKind(10 * deg, 70 * deg), 'дуга', 'острый угол 60° — дуга');
        assert.equal(arcKind(0, 150 * deg), 'дуга', 'тупой угол 150° — дуга');
    });

    QUnit.module('Canvas: arcBetweenSegments — вход массивом точек (lib/canvas.js)');

    QUnit.test('ctx.arcBetweenSegments: три точки равнозначны плоскому массиву координат', function (assert) {
        var points = [{ x: 30, y: 10 }, { x: -20, y: -40 }, { x: 50, y: -40 }];
        var flat = [30, 10, -20, -40, 50, -40];
        assert.deepEqual(arcBetweenSegmentsCalls(points), arcBetweenSegmentsCalls(flat), 'умолчание радиуса: вызовы совпадают');
        assert.deepEqual(arcBetweenSegmentsCalls(points, 15), arcBetweenSegmentsCalls(flat, 15), 'радиус передаётся как прежде');
        assert.deepEqual(arcBetweenSegmentsCalls(points, 15, true), arcBetweenSegmentsCalls(flat, 15, true), 'значок прямого угла: вызовы совпадают');
        assert.deepEqual(arcBetweenSegmentsCalls(points, 15, true).map(function (c) { return c[0]; }), ['line', 'line'],
            'drawRightAngle: два отрезка, а не дуга');
    });

    QUnit.test('ctx.arcBetweenSegments: четыре точки — угол между отрезками', function (assert) {
        // Отрезки (0,0)-(6,0) и (0,-3)-(6,3) пересекаются в (3,0) под углом 45 градусов
        var points = [{ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 0, y: -3 }, { x: 6, y: 3 }];
        var flat = [0, 0, 6, 0, 0, -3, 6, 3];
        assert.deepEqual(arcBetweenSegmentsCalls(points, 12), arcBetweenSegmentsCalls(flat, 12), 'вызовы совпадают');
        assert.deepEqual(arcBetweenSegmentsCalls(points, 12)[0].slice(0, 4), ['arc', 3, 0, 12], 'дуга радиуса 12 при точке пересечения отрезков (3, 0)');
    });

    QUnit.test('ctx.arcBetweenSegments: не три и не четыре точки — ошибка', function (assert) {
        var five = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }, { x: 2, y: 2 }];
        assert.throws(function () { arcBetweenSegmentsCalls(five); }, /три или четыре точки, получено 5/, 'пять точек');
        assert.throws(function () { arcBetweenSegmentsCalls(five.slice(0, 2)); }, /получено 2/, 'две точки');
        assert.throws(function () { arcBetweenSegmentsCalls([0, 0, 1, 0, 1, 1, 0, 1, 2, 2]); }, /получено 5/, 'плоский массив из пяти точек');
    });
};
