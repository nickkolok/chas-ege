'use strict';
// Тест: drawCoordinatePlane: произвольное начало координат.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('Canvas: drawCoordinatePlane — origin (lib/canvas.js)');

    function planeStubCtx() {
        var calls = { translate: [], drawArrow: [], fillText: [], drawLine: [], irregularGrid: [] };
        return {
            lineWidth: 0, font: '',
            irregularGrid: function () { calls.irregularGrid.push(Array.prototype.slice.call(arguments)); },
            translate: function () { calls.translate.push(Array.prototype.slice.call(arguments)); },
            drawArrow: function () { calls.drawArrow.push(Array.prototype.slice.call(arguments)); },
            fillText: function () { calls.fillText.push(Array.prototype.slice.call(arguments)); },
            drawLine: function () { calls.drawLine.push(Array.prototype.slice.call(arguments)); },
            _calls: calls,
        };
    }

    QUnit.test('без origin начало координат в центре холста (поведение по умолчанию)', function (assert) {
        var ctx = planeStubCtx();
        CanvasRenderingContext2D.prototype.drawCoordinatePlane.call(ctx, 400, 400, { hor: 1, ver: 1 }, { x1: '1', y1: '1', sh1: 13 }, 20);
        assert.deepEqual(ctx._calls.translate[0], [200, 200], 'translate в центр холста');
        assert.deepEqual(ctx._calls.drawArrow[0], [0, 190, 0, -190], 'ось Y от height/2-10 до -height/2+10');
        assert.deepEqual(ctx._calls.drawArrow[1], [-190, 0, 190, 0], 'ось X от -width/2+10 до width/2-10');
    });

    QUnit.test('origin сдвигает начало координат, оси доходят до краёв холста', function (assert) {
        var ctx = planeStubCtx();
        CanvasRenderingContext2D.prototype.drawCoordinatePlane.call(ctx, 400, 400, { hor: 1, ver: 1 }, { x1: '1', y1: '1', sh1: 13 }, 20, { x: 100, y: 200 });
        assert.deepEqual(ctx._calls.translate[0], [100, 200], 'translate в заданное начало');
        assert.deepEqual(ctx._calls.drawArrow[1], [-90, 0, 290, 0], 'ось X от 10-originX до width-originX-10');
        assert.deepEqual(ctx._calls.fillText[0], ['x', 280, 15], 'подпись x у правого края холста');
    });
};
