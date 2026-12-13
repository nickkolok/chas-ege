'use strict';
// Тесты: ctx.gridPaper — клетчатая бумага.

module.exports = function (QUnit) {
    QUnit.module('Canvas: gridPaper (lib/canvas.js)');

    QUnit.test('ctx.gridPaper готовит клетчатую бумагу и переводит координаты в клетки', function (assert) {
        assert.ok(typeof CanvasRenderingContext2D.prototype.gridPaper === 'function', 'метод gridPaper определён');
        var calls = [];
        var ctx = {
            canvas: { width: 400, height: 400 },
            fillRect: function () { calls.push(['fillRect'].concat(Array.prototype.slice.call(arguments))); },
            translateToCenter: function () { calls.push(['translateToCenter']); },
            regularGrid: function () { calls.push(['regularGrid'].concat(Array.prototype.slice.call(arguments))); },
            scale: function () { calls.push(['scale'].concat(Array.prototype.slice.call(arguments))); },
        };
        CanvasRenderingContext2D.prototype.gridPaper.call(ctx, 30, 6);
        assert.deepEqual(calls[0], ['fillRect', 0, 0, 400, 400], 'белый фон на весь холст');
        assert.equal(ctx.fillStyle, '#fff', 'цвет фона');
        assert.equal(ctx.strokeStyle, '#888', 'цвет сетки');
        assert.equal(ctx.lineWidth, 1, 'толщина линий сетки');
        assert.deepEqual(calls[1], ['translateToCenter'], 'начало координат — в центре холста');
        assert.deepEqual(calls[2], ['regularGrid', 30, 6], 'сетка ±6 клеток по 30 px');
        assert.deepEqual(calls[3], ['scale', 30, -30], 'масштаб в клетки, ось Y вверх');
    });
};
