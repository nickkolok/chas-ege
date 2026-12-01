'use strict';
// Тест: ctx.drawEllipseWithHiddenHalf.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('Canvas: drawEllipseWithHiddenHalf (lib/canvas.js)');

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

    QUnit.test('drawEllipseWithHiddenHalf: ближняя половина сплошная, дальняя пунктиром', function (assert) {
        var ctx = canvasLog();
        ctx.drawEllipseWithHiddenHalf(170, 255, 75, 19);
        var ellipses = only(ctx, 'ellipse');
        assert.equal(ellipses.length, 2, 'эллипс нарисован двумя половинами');
        assert.deepEqual(ellipses[0].slice(1, 5), [170, 255, 75, 19], 'центр и полуоси');
        assert.deepEqual(ellipses[0].slice(6), [0, Math.PI, false], 'видимая половина 0..PI');
        assert.deepEqual(ellipses[1].slice(6), [Math.PI, 2 * Math.PI, false], 'невидимая половина PI..2PI');
        assert.deepEqual(only(ctx, 'setLineDash'), [['setLineDash', [6, 4]], ['setLineDash', []]], 'пунктир только на второй половине');
        assert.deepEqual(ctx.log.map(function (call) { return call[0]; }),
            ['beginPath', 'ellipse', 'stroke', 'closePath', 'setLineDash',
                'beginPath', 'ellipse', 'stroke', 'closePath', 'setLineDash'],
            'сплошная половина обведена до включения пунктира, пунктир выключен в конце');
    });

    QUnit.test('drawEllipseWithHiddenHalf: ось Y вверх и свой пунктир', function (assert) {
        var ctx = canvasLog();
        ctx.drawEllipseWithHiddenHalf(0, 0, 10, 3, [7, 5], true);
        var ellipses = only(ctx, 'ellipse');
        assert.deepEqual(ellipses[0].slice(6), [Math.PI, 2 * Math.PI, false], 'видимая половина PI..2PI');
        assert.deepEqual(ellipses[1].slice(6), [2 * Math.PI, 3 * Math.PI, false], 'невидимая - оставшаяся половина оборота');
        assert.deepEqual(only(ctx, 'setLineDash')[0], ['setLineDash', [7, 5]], 'штрихи пунктира переданы как есть');
    });
};
