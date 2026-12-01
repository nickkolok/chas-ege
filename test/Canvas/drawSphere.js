'use strict';
// Тест: ctx.drawSphere — шар.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('Canvas: drawSphere (lib/canvas.js)');

    QUnit.test('ctx.drawSphere рисует контур, экватор и пунктирный радиус через библиотечные вызовы', function (assert) {
        assert.ok(typeof CanvasRenderingContext2D.prototype.drawSphere === 'function', 'метод drawSphere определён');
        var calls = [];
        var ctx = {
            drawCircle: function () { calls.push(['drawCircle'].concat(Array.prototype.slice.call(arguments))); },
            drawEllipse: function () { calls.push(['drawEllipse'].concat(Array.prototype.slice.call(arguments))); },
            drawLine: function () { calls.push(['drawLine'].concat(Array.prototype.slice.call(arguments))); },
            setLineDash: function () { calls.push(['setLineDash'].concat(Array.prototype.slice.call(arguments))); },
        };
        CanvasRenderingContext2D.prototype.drawSphere.call(ctx, 10, -5, 40);
        assert.deepEqual(calls[0], ['drawCircle', 10, -5, 40], 'контур: drawCircle(cx, cy, radius)');
        assert.deepEqual(calls[1], ['drawEllipse', 10, -5, 40, 40 * 0.28], 'экватор: drawEllipse(cx, cy, R, R*flat)');
        assert.deepEqual(calls[2], ['setLineDash', [5, 4]], 'перед радиусом включается пунктир');
        var end = calls[3];
        assert.equal(end[0], 'drawLine', 'радиус рисуется drawLine');
        assert.equal(end[1], 10, 'радиус из центра cx');
        assert.equal(end[2], -5, 'радиус из центра cy');
        assert.ok(Math.abs(end[3] - (10 + Math.cos(Math.PI / 4) * 40)) < 1e-9, 'кончик радиуса по X на экваторе');
        assert.ok(Math.abs(end[4] - (-5 + Math.sin(Math.PI / 4) * 40 * 0.28)) < 1e-9, 'кончик радиуса по Y на экваторе');
        assert.deepEqual(calls[4], ['setLineDash', []], 'после радиуса пунктир сбрасывается');
        assert.equal(calls.length, 5, 'ровно пять вызовов: контур, экватор, пунктир, радиус, сброс');
    });

    QUnit.test('ctx.drawSphere с hiddenHalf/diameter/centerDot рисует экватор половинами, диаметр и точку-центра', function (assert) {
        var calls = [];
        var ctx = {
            drawCircle: function () { calls.push(['drawCircle'].concat(Array.prototype.slice.call(arguments))); },
            drawEllipse: function () { calls.push(['drawEllipse'].concat(Array.prototype.slice.call(arguments))); },
            drawLine: function () { calls.push(['drawLine'].concat(Array.prototype.slice.call(arguments))); },
            setLineDash: function () { calls.push(['setLineDash'].concat(Array.prototype.slice.call(arguments))); },
            fillKrug: function () { calls.push(['fillKrug'].concat(Array.prototype.slice.call(arguments))); },
        };
        var flat = 0.3, angle = 0.65 * Math.PI, r = 50, cx = 100, cy = 110, ry = r * flat;
        CanvasRenderingContext2D.prototype.drawSphere.call(ctx, cx, cy, r, {
            flat: flat, radiusAngle: angle, dash: [6, 4], hiddenHalf: true, diameter: true, centerDot: 2.5,
        });
        assert.deepEqual(calls[0], ['drawCircle', cx, cy, r], 'контур: drawCircle(cx, cy, radius)');
        assert.deepEqual(calls[1], ['drawEllipse', cx, cy, r, ry, 0, 0, Math.PI], 'экватор: ближняя половина сплошная');
        assert.deepEqual(calls[2], ['setLineDash', [6, 4]], 'перед дальней половиной включается пунктир');
        assert.deepEqual(calls[3], ['drawEllipse', cx, cy, r, ry, 0, Math.PI, 2 * Math.PI], 'экватор: дальняя половина пунктиром');
        var d = calls[4];
        assert.equal(d[0], 'drawLine', 'диаметр рисуется drawLine');
        var dx = Math.cos(angle) * r, dy = Math.sin(angle) * ry;
        assert.ok(Math.abs(d[1] - (cx + dx)) < 1e-9 && Math.abs(d[2] - (cy + dy)) < 1e-9, 'один конец диаметра на экваторе');
        assert.ok(Math.abs(d[3] - (cx - dx)) < 1e-9 && Math.abs(d[4] - (cy - dy)) < 1e-9, 'второй конец диаметра симметричен относительно центра');
        assert.deepEqual(calls[5], ['setLineDash', []], 'после диаметра пунктир сбрасывается');
        assert.deepEqual(calls[6], ['fillKrug', cx, cy, 2.5], 'точка-центра fillKrug(cx, cy, centerDot)');
        assert.equal(calls.length, 7, 'ровно семь вызовов');
    });

    QUnit.test('ctx.drawSphere с fill=disk и radiusSolid рисует заливку силуэта и сплошной радиус (вариант #1059)', function (assert) {
        var calls = [];
        var ctx = {
            drawCircle: function () { calls.push(['drawCircle'].concat(Array.prototype.slice.call(arguments))); },
            drawEllipse: function () { calls.push(['drawEllipse'].concat(Array.prototype.slice.call(arguments))); },
            drawLine: function () { calls.push(['drawLine'].concat(Array.prototype.slice.call(arguments))); },
            setLineDash: function () { calls.push(['setLineDash'].concat(Array.prototype.slice.call(arguments))); },
            fillKrug: function () { calls.push(['fillKrug'].concat(Array.prototype.slice.call(arguments))); },
        };
        var cx = 100, cy = 150, r = 40, ry = 20;
        CanvasRenderingContext2D.prototype.drawSphere.call(ctx, cx, cy, r, {
            flat: ry / r, dash: [5, 5], hiddenHalf: true, radiusAngle: 0, radiusSolid: true, fill: 'disk',
        });
        assert.deepEqual(calls[0], ['fillKrug', cx, cy, r], 'заливка силуэта до контура');
        assert.deepEqual(calls[1], ['drawCircle', cx, cy, r], 'контур: drawCircle(cx, cy, radius)');
        assert.deepEqual(calls[2], ['drawEllipse', cx, cy, r, ry, 0, 0, Math.PI], 'экватор: ближняя половина сплошная');
        assert.deepEqual(calls[3], ['setLineDash', [5, 5]], 'перед дальней половиной включается пунктир');
        assert.deepEqual(calls[4], ['drawEllipse', cx, cy, r, ry, 0, Math.PI, 2 * Math.PI], 'экватор: дальняя половина пунктиром');
        assert.deepEqual(calls[5], ['setLineDash', []], 'перед сплошным радиусом пунктир сбрасывается');
        assert.deepEqual(calls[6], ['drawLine', cx, cy, cx + r, cy], 'сплошной горизонтальный радиус к экватору');
        assert.deepEqual(calls[7], ['setLineDash', []], 'после радиуса пунктир сброшен');
        assert.equal(calls.length, 8, 'ровно восемь вызовов');
    });

    QUnit.test('ctx.drawSphere с fill=equator заливает эллипс экватора', function (assert) {
        var calls = [];
        var ctx = {
            drawCircle: function () { calls.push(['drawCircle'].concat(Array.prototype.slice.call(arguments))); },
            drawEllipse: function () { calls.push(['drawEllipse'].concat(Array.prototype.slice.call(arguments))); },
            drawLine: function () { calls.push(['drawLine'].concat(Array.prototype.slice.call(arguments))); },
            setLineDash: function () { calls.push(['setLineDash'].concat(Array.prototype.slice.call(arguments))); },
            fillKrug: function () { calls.push(['fillKrug'].concat(Array.prototype.slice.call(arguments))); },
            beginPath: function () { calls.push(['beginPath']); },
            ellipse: function () { calls.push(['ellipse'].concat(Array.prototype.slice.call(arguments))); },
            fill: function () { calls.push(['fill']); },
            closePath: function () { calls.push(['closePath']); },
        };
        var cx = 100, cy = 150, r = 120, ry = 20;
        CanvasRenderingContext2D.prototype.drawSphere.call(ctx, cx, cy, r, {
            flat: ry / r, dash: [5, 5], hiddenHalf: true, radiusAngle: 0, radiusSolid: true, fill: 'equator',
        });
        assert.deepEqual(calls[0], ['beginPath'], 'заливка экватора: beginPath');
        assert.deepEqual(calls[1], ['ellipse', cx, cy, r, ry, 0, 0, 2 * Math.PI], 'заливка экватора: полный эллипс');
        assert.deepEqual(calls[2], ['fill'], 'заливка экватора: fill');
        assert.deepEqual(calls[3], ['closePath'], 'заливка экватора: closePath');
        assert.deepEqual(calls[4], ['drawCircle', cx, cy, r], 'контур после заливки');
        assert.equal(calls.length, 11, 'заливка (4 вызова) + контур + две половины экватора + пунктир + сброс + радиус + сброс');
    });

    QUnit.test('ctx.drawSphere с radius: false рисует только контур и экватор (вариант #1058)', function (assert) {
        var calls = [];
        var ctx = {
            drawCircle: function () { calls.push(['drawCircle'].concat(Array.prototype.slice.call(arguments))); },
            drawEllipse: function () { calls.push(['drawEllipse'].concat(Array.prototype.slice.call(arguments))); },
            drawLine: function () { calls.push(['drawLine'].concat(Array.prototype.slice.call(arguments))); },
            setLineDash: function () { calls.push(['setLineDash'].concat(Array.prototype.slice.call(arguments))); },
        };
        var r = 150;
        CanvasRenderingContext2D.prototype.drawSphere.call(ctx, 0, 0, r, {
            flat: 20 / r, dash: [5, 5], hiddenHalf: true, radius: false,
        });
        assert.deepEqual(calls[0], ['drawCircle', 0, 0, 150], 'контур: drawCircle(cx, cy, radius)');
        assert.equal(calls[1][0], 'drawEllipse', 'ближняя половина экватора');
        assert.deepEqual(calls[1].slice(1, 4), [0, 0, 150], 'центр и большая полуось');
        assert.ok(Math.abs(calls[1][4] - 20) < 1e-9, 'малая полуось 20');
        assert.deepEqual(calls[1].slice(5), [0, 0, Math.PI], 'ближняя половина сплошная');
        assert.deepEqual(calls[2], ['setLineDash', [5, 5]], 'перед дальней половиной включается пунктир');
        assert.equal(calls[3][0], 'drawEllipse', 'дальняя половина экватора');
        assert.deepEqual(calls[3].slice(5), [0, Math.PI, 2 * Math.PI], 'дальняя половина пунктиром');
        assert.deepEqual(calls[4], ['setLineDash', []], 'пунктир сброшен');
        assert.equal(calls.length, 5, 'ровно пять вызовов: радиус не рисуется');
    });
};
