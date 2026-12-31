'use strict';
// Тест: CanvasRenderingContext2D.prototype.drawVector из lib/canvas.js —
// стрелка через drawArrow (открытый наконечник) плюс подпись за концом.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): метод висит на прототипе контекста.

module.exports = function registerDrawVectorTests(QUnit) {
    QUnit.module('Canvas: drawVector (lib/canvas.js)');

    function recordingCtx() {
        var calls = [];
        var ctx = {
            strokeStyle: '#000', fillStyle: '#000', lineWidth: 1,
            font: '10px sans-serif', textAlign: 'start', textBaseline: 'alphabetic',
            save: function () { calls.push(['save']); },
            restore: function () { calls.push(['restore']); },
            beginPath: function () { calls.push(['beginPath']); },
            closePath: function () { calls.push(['closePath']); },
            moveTo: function (x, y) { calls.push(['moveTo', x, y]); },
            lineTo: function (x, y) { calls.push(['lineTo', x, y]); },
            stroke: function () { calls.push(['stroke']); },
            fill: function () { calls.push(['fill']); },
            fillText: function (s, x, y) { calls.push(['fillText', s, x, y, this.font, this.textAlign, this.textBaseline]); },
        };
        ctx.drawArrow = CanvasRenderingContext2D.prototype.drawArrow;
        return { ctx: ctx, calls: calls };
    }

    QUnit.test('ctx.drawVector рисует стрелку через drawArrow и подпись за концом', function (assert) {
        assert.ok(typeof CanvasRenderingContext2D.prototype.drawVector === 'function', 'метод drawVector определён');
        var rec = recordingCtx();
        CanvasRenderingContext2D.prototype.drawVector.call(rec.ctx, 0, 0, 65, 0, '1', { color: 'black' });
        var calls = rec.calls;
        assert.ok(calls.some(function (c) { return c[0] === 'moveTo' && c[1] === 0 && c[2] === 0; }), 'moveTo в начало');
        assert.ok(calls.some(function (c) { return c[0] === 'lineTo' && c[1] === 65 && c[2] === 0; }), 'lineTo в конец');
        assert.ok(calls.some(function (c) { return c[0] === 'stroke'; }), 'стержень обведён');
        assert.equal(calls.filter(function (c) { return c[0] === 'fill'; }).length, 0, 'наконечник открытый, без заливки');
        assert.ok(calls.some(function (c) { return c[0] === 'moveTo' && Math.abs(c[1] - 55) < 1e-9 && Math.abs(c[2] - 3.75) < 1e-9; }), 'ус наконечника (55, 3.75)');
        assert.ok(calls.some(function (c) { return c[0] === 'lineTo' && Math.abs(c[1] - 55) < 1e-9 && Math.abs(c[2] + 3.75) < 1e-9; }), 'ус наконечника (55, -3.75)');
        var texts = calls.filter(function (c) { return c[0] === 'fillText'; });
        assert.equal(texts.length, 1, 'подпись одна');
        assert.equal(texts[0][1], '1', 'текст подписи');
        assert.ok(Math.abs(texts[0][2] - 80) < 1e-9 && Math.abs(texts[0][3] - 0) < 1e-9, 'подпись в (80, 0): конец + labelOffset 15');
        assert.deepEqual(texts[0].slice(4), ['bold 16px serif', 'center', 'middle'], 'шрифт и выравнивание подписи');
        assert.equal(rec.ctx.strokeStyle, 'black', 'цвет выставлен');
        assert.equal(rec.ctx.lineWidth, 2.5, 'толщина 2.5');
        assert.equal(calls.filter(function (c) { return c[0] === 'save'; }).length, 1, 'save один раз');
        assert.equal(calls.filter(function (c) { return c[0] === 'restore'; }).length, 1, 'restore один раз');
    });

    QUnit.test('ctx.drawVector без label не рисует подпись', function (assert) {
        var rec = recordingCtx();
        CanvasRenderingContext2D.prototype.drawVector.call(rec.ctx, 0, 0, 65, 0);
        assert.equal(rec.calls.filter(function (c) { return c[0] === 'fillText'; }).length, 0, 'fillText не вызывался');
        assert.ok(rec.calls.some(function (c) { return c[0] === 'stroke'; }), 'стрелка всё равно нарисована');
    });

    QUnit.test('ctx.drawVector: labelOffset задаёт вынос подписи', function (assert) {
        var rec = recordingCtx();
        CanvasRenderingContext2D.prototype.drawVector.call(rec.ctx, 0, 0, 65, 0, '2', { labelOffset: 20 });
        var texts = rec.calls.filter(function (c) { return c[0] === 'fillText'; });
        assert.equal(texts.length, 1, 'подпись одна');
        assert.ok(Math.abs(texts[0][2] - 85) < 1e-9 && Math.abs(texts[0][3] - 0) < 1e-9, 'подпись в (85, 0)');
    });
};
