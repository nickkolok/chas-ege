'use strict';
// Тест: CanvasRenderingContext2D.prototype.hatchSegment из lib/canvas.js.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): метод висит на прототипе контекста.

module.exports = function registerHatchSegmentTests(QUnit) {
    QUnit.module('Canvas: hatchSegment (lib/canvas.js)');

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
            fillText: function (s, x, y) { calls.push(['fillText', s, x, y]); },
        };
        ctx.drawLine = CanvasRenderingContext2D.prototype.drawLine;
        return { ctx: ctx, calls: calls };
    }

    QUnit.test('ctx.hatchSegment штрихует горизонтальный отрезок вниз-влево', function (assert) {
        assert.ok(typeof CanvasRenderingContext2D.prototype.hatchSegment === 'function', 'метод hatchSegment определён');
        var rec = recordingCtx();
        CanvasRenderingContext2D.prototype.hatchSegment.call(rec.ctx, 40, 310, 360, 310, 8);
        var moves = rec.calls.filter(function (c) { return c[0] === 'moveTo'; });
        var lines = rec.calls.filter(function (c) { return c[0] === 'lineTo'; });
        assert.equal(moves.length, 40, '40 штрихов на отрезке 320 с шагом 8');
        assert.deepEqual(moves[0], ['moveTo', 40, 310], 'первый штрих от начала');
        assert.deepEqual(lines[0], ['lineTo', 32, 318], 'первый штрих вниз-влево на 8');
        assert.deepEqual(moves[39], ['moveTo', 352, 310], 'последний штрих');
        assert.deepEqual(lines[39], ['lineTo', 344, 318], 'последний штрих вниз-влево');
    });
};
