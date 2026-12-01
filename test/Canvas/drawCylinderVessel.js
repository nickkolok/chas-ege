'use strict';
// Тест: ctx.drawCylinderVessel — сосуд с жидкостью.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('Canvas: drawCylinderVessel (lib/canvas.js)');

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

    QUnit.test('drawCylinderVessel: жидкость одним контуром, ободок, стенки, дно и поверхность', function (assert) {
        var ctx = canvasLog();
        ctx.fillStyle = '#123456';
        ctx.drawCylinderVessel({ cx: 170, yTop: 40, yBottom: 255, r: 75, liquidY: 137, liquidColor: '#abcdef' });
        assert.equal(only(ctx, 'fill').length, 1, 'жидкость залита ровно один раз');
        assert.equal(ctx.fillStyle, '#123456', 'fillStyle после рисования не изменился');
        var ellipses = only(ctx, 'ellipse');
        assert.equal(ellipses.length, 7, 'две дуги контура жидкости, ободок и по две половины дна и поверхности');
        assert.deepEqual(ellipses[0].slice(1), [170, 255, 75, 18.75, 0, Math.PI, 0, true], 'контур идёт по ближней половине дна');
        assert.deepEqual(ellipses[1].slice(1), [170, 137, 75, 18.75, 0, 0, Math.PI, true], 'и по дальней половине поверхности');
        assert.deepEqual(ellipses[2].slice(1), [170, 40, 75, 18.75, 0, 0, 2 * Math.PI, false], 'ободок целиком, ry по умолчанию 0.25*r');
        assert.deepEqual(only(ctx, 'moveTo').slice(1), [['moveTo', 95, 40], ['moveTo', 245, 40]], 'стенки начинаются у ободка');
        assert.deepEqual(only(ctx, 'lineTo').slice(2), [['lineTo', 95, 255], ['lineTo', 245, 255]], 'и заканчиваются у дна');
    });

    QUnit.test('drawCylinderVessel: без уровня жидкости сосуд пустой', function (assert) {
        var ctx = canvasLog();
        ctx.drawCylinderVessel({ cx: 0, yTop: -100, yBottom: 100, r: 50, ry: 15 });
        assert.equal(only(ctx, 'fill').length, 0, 'заливки нет');
        var ellipses = only(ctx, 'ellipse');
        assert.equal(ellipses.length, 3, 'ободок и две половины дна');
        assert.deepEqual(ellipses[0].slice(1, 5), [0, -100, 50, 15], 'свои полуоси');
    });
};
