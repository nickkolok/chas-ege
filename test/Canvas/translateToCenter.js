'use strict';
// Тесты: ctx.translateToCenter — перенос начала координат.

module.exports = function (QUnit) {
    QUnit.module('Canvas: translateToCenter (lib/canvas.js)');

    QUnit.test('ctx.translateToCenter переносит начало координат в центр холста', function (assert) {
        assert.ok(typeof CanvasRenderingContext2D.prototype.translateToCenter === 'function', 'метод translateToCenter определён');
        var calls = [];
        var ctx = {
            canvas: { width: 400, height: 300 },
            translate: function () {
                calls.push(Array.prototype.slice.call(arguments));
            },
        };
        CanvasRenderingContext2D.prototype.translateToCenter.call(ctx);
        assert.equal(calls.length, 1, 'translate вызван ровно один раз');
        assert.deepEqual(calls[0], [200, 150], 'translate(width/2, height/2)');
    });
};
