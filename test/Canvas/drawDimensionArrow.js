'use strict';
// Тест: ctx.drawDimensionArrow — размерная стрелка.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('Canvas: drawDimensionArrow (lib/canvas.js)');

    // В Node.js CanvasRenderingContext2D - заглушка (см. run-node-tests.js),
    // поэтому низкоуровневые вызовы пишем в журнал, а рисуем методами прототипа.
    var canvasLog = function () {
        var ctx = Object.create(CanvasRenderingContext2D.prototype);
        ctx.log = [];
        ['beginPath', 'moveTo', 'lineTo', 'ellipse', 'arc', 'stroke', 'fill', 'closePath', 'setLineDash', 'fillText'].forEach(function (name) {
            ctx[name] = function () {
                ctx.log.push([name].concat(Array.prototype.slice.call(arguments)));
            };
        });
        ctx.canvas = { width: 400, height: 300 };
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'start';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#000000';
        return ctx;
    };

    var only = function (ctx, name) {
        return ctx.log.filter(function (call) { return call[0] === name; });
    };

    QUnit.test('drawDimensionArrow: два наконечника и буква справа от середины', function (assert) {
        var ctx = canvasLog();
        ctx.drawDimensionArrow(270, 255, 137, 'h');
        assert.deepEqual(only(ctx, 'moveTo')[0], ['moveTo', 270, 255], 'первая стрелка от дна');
        assert.deepEqual(only(ctx, 'lineTo')[0], ['lineTo', 270, 137], 'к поверхности жидкости');
        assert.ok(only(ctx, 'moveTo').some(function (call) { return call[1] === 270 && call[2] === 137; }),
            'вторая стрелка начинается у поверхности: наконечники с обоих концов');
        assert.deepEqual(only(ctx, 'fillText'), [['fillText', 'h', 278, 196]], 'буква справа от стрелки, на середине отрезка');
        assert.equal(ctx.font, '10px sans-serif', 'шрифт восстановлен');
        assert.equal(ctx.textAlign, 'start', 'textAlign восстановлен');
        assert.equal(ctx.textBaseline, 'alphabetic', 'textBaseline восстановлен');

        var bare = canvasLog();
        bare.drawDimensionArrow(10, 0, 100);
        assert.equal(only(bare, 'fillText').length, 0, 'без обозначения буквы нет');
        assert.equal(only(bare, 'stroke').length, 2, 'стрелки две');
    });
};
