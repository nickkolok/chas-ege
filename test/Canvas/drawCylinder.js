'use strict';
// Тест: ctx.drawCylinder.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('Canvas: drawCylinder (lib/canvas.js)');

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

    QUnit.test('drawCylinder: верхнее основание целиком, образующие, нижнее с невидимой половиной', function (assert) {
        var ctx = canvasLog();
        ctx.drawCylinder({ cx: 100, yTop: 10, yBottom: 310, r: 150, ry: 30, dash: [4, 5] });
        var ellipses = only(ctx, 'ellipse');
        assert.equal(ellipses.length, 3, 'верхнее основание целиком и две половины нижнего');
        assert.deepEqual(ellipses[0].slice(1), [100, 10, 150, 30, 0, 0, 2 * Math.PI, false], 'верхнее основание - полный эллипс');
        assert.deepEqual(ellipses[1].slice(1), [100, 310, 150, 30, 0, 0, Math.PI, false], 'ближняя половина нижнего сплошная');
        assert.deepEqual(ellipses[2].slice(6), [Math.PI, 2 * Math.PI, false], 'дальняя половина нижнего');
        assert.deepEqual(only(ctx, 'moveTo'), [['moveTo', -50, 10], ['moveTo', 250, 10]], 'образующие от верхнего основания');
        assert.deepEqual(only(ctx, 'lineTo'), [['lineTo', -50, 310], ['lineTo', 250, 310]], 'до нижнего');
        assert.deepEqual(only(ctx, 'setLineDash'), [['setLineDash', [4, 5]], ['setLineDash', []]], 'пунктир только на дальней половине');
        assert.equal(only(ctx, 'fill').length, 0, 'каркас без заливки');
    });

    QUnit.test('drawCylinder: ry и пунктир по умолчанию', function (assert) {
        var ctx = canvasLog();
        ctx.drawCylinder({ cx: 0, yTop: -100, yBottom: 100, r: 50 });
        var ellipses = only(ctx, 'ellipse');
        assert.deepEqual(ellipses[0].slice(1, 5), [0, -100, 50, 12.5], 'малая полуось по умолчанию 0.25*r');
        assert.deepEqual(only(ctx, 'setLineDash')[0], ['setLineDash', [6, 4]], 'пунктир по умолчанию');
    });
};
