'use strict';
// Тест: CanvasRenderingContext2D.prototype.gridPaper из lib/canvas.js — толщина линий сетки.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('Canvas: gridPaper — толщина линий сетки (lib/canvas.js)');

    QUnit.test('ctx.gridPaper: толщина сетки — третий аргумент, по умолчанию 1', function (assert) {
        var ctx = {
            canvas: { width: 400, height: 400 },
            fillRect: function () {},
            translateToCenter: function () {},
            regularGrid: function () {},
            scale: function () {},
        };
        CanvasRenderingContext2D.prototype.gridPaper.call(ctx, 40, 5);
        assert.equal(ctx.lineWidth, 1, 'без третьего аргумента толщина сетки 1 px');
        CanvasRenderingContext2D.prototype.gridPaper.call(ctx, 40, 5, 0.5);
        assert.equal(ctx.lineWidth, 0.5, 'третий аргумент задаёт толщину сетки');
    });
};
