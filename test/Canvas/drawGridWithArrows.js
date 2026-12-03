'use strict';
// Тесты: ctx.drawGridWithArrows: подписи оси X, пунктир сетки, начало координат.

module.exports = function (QUnit) {
    QUnit.module('Canvas: drawGridWithArrows — labelsX (lib/canvas.js)');

    function gridLabelStubCtx(labels) {
        return {
            lineWidth: 0, font: '', textAlign: '', textBaseline: '',
            save: function () {}, restore: function () {},
            translate: function () {}, scale: function () {},
            setLineDash: function () {},
            fillText: function (text) { labels.push(text); },
            irregularGrid: function () {},
            drawArrow: function () {},
            drawLine: function () {},
        };
    }

    function gridStubCtx(events) {
        return {
            lineWidth: 0, font: '', textAlign: '', textBaseline: '',
            save: function () { events.push(['save']); },
            restore: function () { events.push(['restore']); },
            translate: function () { events.push(['translate']); },
            scale: function () { events.push(['scale']); },
            setLineDash: function (d) { events.push(['dash', Array.prototype.slice.call(d)]); },
            fillText: function () { events.push(['label']); },
            irregularGrid: function () { events.push(['grid']); },
            drawArrow: function () { events.push(['arrow']); },
            drawLine: function () { events.push(['tick']); },
        };
    }

    // Стаб следит за преобразованием координат и запоминает стрелки осей
    // в координатах контекста на момент вызова drawGridWithArrows.
    function gridTransformStubCtx(arrows) {
        var st = { sx: 1, sy: 1, tx: 0, ty: 0 };
        var stack = [];
        return {
            lineWidth: 0, font: '', textAlign: '', textBaseline: '',
            save: function () { stack.push({ sx: st.sx, sy: st.sy, tx: st.tx, ty: st.ty }); },
            restore: function () {
                var s = stack.pop();
                st.sx = s.sx; st.sy = s.sy; st.tx = s.tx; st.ty = s.ty;
            },
            translate: function (x, y) { st.tx += st.sx * x; st.ty += st.sy * y; },
            scale: function (x, y) { st.sx *= x; st.sy *= y; },
            setLineDash: function () {},
            fillText: function () {},
            irregularGrid: function () {},
            drawArrow: function (x1, y1, x2, y2) {
                arrows.push([st.tx + st.sx * x1, st.ty + st.sy * y1, st.tx + st.sx * x2, st.ty + st.sy * y2]);
            },
            drawLine: function () {},
        };
    }

    QUnit.test('typeX=custom: подписи оси X берутся из labelsX по порядку', function (assert) {
        assert.ok(typeof CanvasRenderingContext2D.prototype.drawGridWithArrows === 'function', 'метод drawGridWithArrows определён');
        var labels = [];
        var ctx = gridLabelStubCtx(labels);
        CanvasRenderingContext2D.prototype.drawGridWithArrows.call(ctx, {
            typeX: 'custom', labelsX: ['янв', 'фев', 'мар'],
            gridWidth: 120, gridHeight: 60, cellWidth: 40, cellHeight: 40,
            stepX: 1, stepByCeilX: 1, minX: 0, maxX: 12, maxY: 3,
        });
        // подписи оси X рисуются раньше подписей оси Y: первые три fillText — кастомные
        assert.deepEqual(labels.slice(0, 3), ['янв', 'фев', 'мар'], 'подписи оси X взяты из labelsX');
    });

    QUnit.test('typeX=custom: лишние засечки получают пустую подпись, а не undefined', function (assert) {
        var labels = [];
        var ctx = gridLabelStubCtx(labels);
        CanvasRenderingContext2D.prototype.drawGridWithArrows.call(ctx, {
            typeX: 'custom', labelsX: ['a', 'b'],
            gridWidth: 160, gridHeight: 60, cellWidth: 40, cellHeight: 40,
            stepX: 1, stepByCeilX: 1, minX: 0, maxX: 12, maxY: 3,
        });
        // 4 засечки по X (i=0,40,80,120), подписей всего 2
        assert.deepEqual(labels.slice(0, 4), ['a', 'b', '', ''], 'недостающие подписи — пустая строка');
    });

    QUnit.test('без typeX=custom сохраняются числовые подписи', function (assert) {
        var labels = [];
        var ctx = gridLabelStubCtx(labels);
        CanvasRenderingContext2D.prototype.drawGridWithArrows.call(ctx, {
            gridWidth: 120, gridHeight: 60, cellWidth: 40, cellHeight: 40,
            stepX: 1, stepByCeilX: 1, minX: 0, maxX: 12, maxY: 3,
        });
        assert.deepEqual(labels.slice(0, 3), [(0).ts(), (1).ts(), (2).ts()], 'по умолчанию подписи числовые');
    });

    QUnit.module('Canvas: drawGridWithArrows — gridLineDash (lib/canvas.js)');

    QUnit.test('gridLineDash применяется к сетке, а до осей состояние восстанавливается', function (assert) {
        assert.ok(typeof CanvasRenderingContext2D.prototype.drawGridWithArrows === 'function', 'метод drawGridWithArrows определён');
        var events = [];
        var ctx = gridStubCtx(events);
        CanvasRenderingContext2D.prototype.drawGridWithArrows.call(ctx, {
            gridLineDash: [3, 3], gridWidth: 60, gridHeight: 60, cellWidth: 10, cellHeight: 10, maxX: 3, maxY: 3,
        });
        var gi = -1, ai = -1, i;
        for (i = 0; i < events.length; i++) {
            if (events[i][0] === 'grid' && gi < 0) gi = i;
            if (events[i][0] === 'arrow' && ai < 0) ai = i;
        }
        assert.ok(gi >= 0 && ai > gi, 'сетка рисуется до осей');
        var dashBeforeGrid = null;
        for (i = 0; i < gi; i++) if (events[i][0] === 'dash') dashBeforeGrid = events[i][1];
        assert.deepEqual(dashBeforeGrid, [3, 3], 'перед сеткой установлен пунктир [3, 3]');
        var restoreBetween = false;
        for (i = gi + 1; i < ai; i++) if (events[i][0] === 'restore') restoreBetween = true;
        assert.ok(restoreBetween, 'после сетки и до осей — restore(): оси рисуются в прежнем состоянии');
    });

    QUnit.test('без gridLineDash пунктир контекста не трогается (поведение по умолчанию)', function (assert) {
        var events = [];
        var ctx = gridStubCtx(events);
        CanvasRenderingContext2D.prototype.drawGridWithArrows.call(ctx, {
            gridWidth: 60, gridHeight: 60, cellWidth: 10, cellHeight: 10, maxX: 3, maxY: 3,
        });
        var dashCalls = 0;
        for (var i = 0; i < events.length; i++) {
            if (events[i][0] === 'dash') dashCalls++;
        }
        assert.equal(dashCalls, 0, 'setLineDash не вызывается');
    });

    QUnit.module('Canvas: drawGridWithArrows — origin (lib/canvas.js)');

    QUnit.test('drawGridWithArrows возвращает точку пересечения осей', function (assert) {
        assert.ok(typeof CanvasRenderingContext2D.prototype.drawGridWithArrows === 'function', 'метод drawGridWithArrows определён');
        var arrows = [];
        var ctx = gridTransformStubCtx(arrows);
        var origin = CanvasRenderingContext2D.prototype.drawGridWithArrows.call(ctx, {
            gridWidth: 460, gridHeight: 440, cellWidth: 40, cellHeight: 40,
            minX: 0, maxX: 12, minY: 90, maxY: 130, stepY: 5,
        });
        assert.deepEqual(origin, { originX: 40, originY: 360 }, 'начало — (cellWidth, gridHeight - 2 * cellHeight)');
        assert.equal(arrows[0][1], origin.originY, 'ось X лежит на возвращённой ординате');
        assert.equal(arrows[0][3], origin.originY, 'ось X горизонтальна');
        assert.equal(arrows[1][0], origin.originX, 'ось Y лежит на возвращённой абсциссе');
        assert.equal(arrows[1][2], origin.originX, 'ось Y вертикальна');
    });

    QUnit.test('начало координат по умолчанию', function (assert) {
        var arrows = [];
        var ctx = gridTransformStubCtx(arrows);
        var origin = CanvasRenderingContext2D.prototype.drawGridWithArrows.call(ctx, {});
        assert.deepEqual(origin, { originX: 30, originY: 330 }, 'cellWidth 30, gridHeight 390 → (30, 330)');
        assert.equal(arrows[0][1], origin.originY, 'ось X на той же ординате');
        assert.equal(arrows[1][0], origin.originX, 'ось Y на той же абсциссе');
    });

    QUnit.test('неквадратная клетка: originX от cellWidth, originY от cellHeight', function (assert) {
        var arrows = [];
        var ctx = gridTransformStubCtx(arrows);
        var origin = CanvasRenderingContext2D.prototype.drawGridWithArrows.call(ctx, {
            gridWidth: 200, gridHeight: 300, cellWidth: 25, cellHeight: 20, maxX: 8, maxY: 10,
        });
        assert.deepEqual(origin, { originX: 25, originY: 260 }, '(25, 300 - 2 * 20)');
        assert.equal(arrows[0][1], origin.originY, 'ось X на той же ординате');
        assert.equal(arrows[1][0], origin.originX, 'ось Y на той же абсциссе');
    });

    QUnit.test('minX/minY подписывают засечки, но начало координат не сдвигают', function (assert) {
        var arrows1 = [], arrows2 = [];
        var o1 = CanvasRenderingContext2D.prototype.drawGridWithArrows.call(gridTransformStubCtx(arrows1), {
            gridWidth: 200, gridHeight: 300, cellWidth: 25, cellHeight: 20, minX: 0, minY: 0, maxX: 8, maxY: 10,
        });
        var o2 = CanvasRenderingContext2D.prototype.drawGridWithArrows.call(gridTransformStubCtx(arrows2), {
            gridWidth: 200, gridHeight: 300, cellWidth: 25, cellHeight: 20, minX: 5, minY: 90, maxX: 13, maxY: 130,
        });
        assert.deepEqual(o2, o1, 'начало координат зависит только от размеров сетки и клетки');
    });
};
