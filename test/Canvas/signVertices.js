'use strict';
// Тест: CanvasRenderingContext2D.prototype.signVertices из lib/canvas.js: подписи вершин и режим awayFrom.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): метод висит на прототипе контекста.

module.exports = function registerSignVerticesTests(QUnit) {
    QUnit.module('Canvas: signVertices (lib/canvas.js)');

    QUnit.test('ctx.signVertices подписывает каждую вершину своей буквой', function (assert) {
        assert.ok(typeof CanvasRenderingContext2D.prototype.signVertices === 'function', 'метод signVertices определён');
        var calls = [];
        var ctx = {
            font: '',
            save: function () { calls.push({ op: 'save' }); },
            restore: function () { calls.push({ op: 'restore' }); },
            scale: function (x, y) { calls.push({ op: 'scale', x: x, y: y }); },
            fillText: function (text, x, y) { calls.push({ op: 'text', text: text, x: x, y: y, font: this.font }); },
        };
        var points = [{ x: 10, y: 20 }, { x: -30, y: 40 }, { x: 50, y: -60 }];
        CanvasRenderingContext2D.prototype.signVertices.call(ctx, points, ['A', 'B', 'C']);
        var texts = calls.filter(function (c) { return c.op === 'text'; });
        assert.equal(texts.length, 3, 'по одной подписи на вершину');
        assert.deepEqual(texts[0], { op: 'text', text: 'A', x: 10, y: 5, font: '20px liberation_sans' }, 'первая половина вершин: подпись под вершиной (-y + 25)');
        assert.deepEqual(texts[1], { op: 'text', text: 'B', x: -30, y: -15, font: '20px liberation_sans' }, 'вторая вершина тоже в первой половине (i < 3/2)');
        assert.deepEqual(texts[2], { op: 'text', text: 'C', x: 50, y: 55, font: '20px liberation_sans' }, 'вторая половина вершин: подпись над вершиной (-y - 5)');
        assert.deepEqual(calls.filter(function (c) { return c.op === 'scale'; }), [{ op: 'scale', x: 1, y: -1 }], 'ось Y отражается ровно один раз');
        assert.equal(calls[0].op, 'save', 'контекст сохраняется до переворота оси');
        assert.equal(calls[calls.length - 1].op, 'restore', 'контекст восстанавливается после подписей');
    });

    QUnit.test('ctx.signVertices: чётное число вершин и пустой список', function (assert) {
        var calls = [];
        var ctx = {
            font: '',
            save: function () {},
            restore: function () {},
            scale: function () {},
            fillText: function (text, x, y) { calls.push({ text: text, x: x, y: y }); },
        };
        CanvasRenderingContext2D.prototype.signVertices.call(ctx, [{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }], ['A', 'B', 'C', 'D']);
        assert.deepEqual(calls.map(function (c) { return c.y; }), [25, 24, -7, -8], 'первые две вершины +25, последние две -5');
        calls = [];
        CanvasRenderingContext2D.prototype.signVertices.call(ctx, [], []);
        assert.equal(calls.length, 0, 'пустой список вершин - ни одной подписи');
    });

    QUnit.test('ctx.signVertices: настройка above задаёт вершины для подписи сверху', function (assert) {
        var calls = [];
        var ctx = {
            font: '',
            save: function () {},
            restore: function () {},
            scale: function () {},
            fillText: function (text, x, y) { calls.push({ text: text, x: x, y: y }); },
        };
        var points = [{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }, { x: 4, y: 4 }];
        CanvasRenderingContext2D.prototype.signVertices.call(ctx, points, ['A', 'B', 'C', 'K', 'M'], { above: [2, 3] });
        assert.deepEqual(calls.map(function (c) { return c.y; }), [25, 24, -7, -8, 21], 'вершины 2 и 3 сверху (-5), остальные снизу (+25)');
        assert.deepEqual(calls.map(function (c) { return c.text; }), ['A', 'B', 'C', 'K', 'M'], 'буквы в порядке вершин');
        calls = [];
        CanvasRenderingContext2D.prototype.signVertices.call(ctx, points, ['A', 'B', 'C', 'K', 'M']);
        assert.deepEqual(calls.map(function (c) { return c.y; }), [25, 24, 23, -8, -9], 'без above сохраняется правило половин');
        assert.throws(function () {
            CanvasRenderingContext2D.prototype.signVertices.call(ctx, points, ['A', 'B', 'C', 'K', 'M'], [2, 3]);
        }, /above/, 'массив третьим аргументом — ошибка с подсказкой про {above: [...]}');
    });

    QUnit.test('ctx.signVertices: необязательные настройки options', function (assert) {
        var calls;
        function makeCtx() {
            calls = [];
            return {
                font: 'контекст', textAlign: 'start', textBaseline: 'alphabetic', fillStyle: '#000',
                save: function () {},
                restore: function () {},
                scale: function () {},
                fillText: function (text, x, y) {
                    calls.push({ text: text, y: y, font: this.font, textAlign: this.textAlign, textBaseline: this.textBaseline, fillStyle: this.fillStyle });
                },
            };
        }
        var points = [{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }];
        CanvasRenderingContext2D.prototype.signVertices.call(makeCtx(), points, ['A', 'B', 'C'], {
            font: '16px liberation_sans', textAlign: 'center', textBaseline: 'middle', fillStyle: '#f00', offsetBelow: 20, offsetAbove: -10,
        });
        assert.deepEqual(calls.map(function (c) { return c.y; }), [20, 19, -12], 'отступы из options, без above — правило половин');
        assert.deepEqual([calls[0].font, calls[0].textAlign, calls[0].textBaseline, calls[0].fillStyle],
            ['16px liberation_sans', 'center', 'middle', '#f00'], 'шрифт, выравнивание и цвет из options');
        CanvasRenderingContext2D.prototype.signVertices.call(makeCtx(), points, ['A', 'B', 'C'], { above: [0], textAlign: 'center' });
        assert.deepEqual(calls.map(function (c) { return c.y; }), [-5, 24, 23], 'не заданные отступы — по умолчанию');
        assert.deepEqual([calls[0].font, calls[0].textAlign, calls[0].textBaseline, calls[0].fillStyle],
            ['20px liberation_sans', 'center', 'alphabetic', '#000'], 'не заданное — шрифт по умолчанию, остальное из контекста');
    });

    QUnit.module('Canvas: signVertices — awayFrom (lib/canvas.js)');

    QUnit.test('ctx.signVertices: awayFrom ставит подписи наружу от точки', function (assert) {
        var calls = [];
        var ctx = {
            font: '', textAlign: 'start', textBaseline: 'alphabetic',
            save: function () {},
            restore: function () {},
            scale: function () {},
            fillText: function (text, x, y) { calls.push({ text: text, x: x, y: y, textAlign: this.textAlign, textBaseline: this.textBaseline }); },
        };
        var points = [{ x: 3, y: 4 }, { x: -4, y: 3 }, { x: -3, y: -4 }, { x: 4, y: -3 }];
        CanvasRenderingContext2D.prototype.signVertices.call(ctx, points, ['A', 'B', 'C', 'D'], {
            textAlign: 'center', textBaseline: 'middle', awayFrom: { x: 0, y: 0 }, distance: 10,
        });
        assert.deepEqual(calls.map(function (c) { return [c.text, c.x, c.y]; }), [
            ['A', 9, -12],
            ['B', -12, -9],
            ['C', -9, 12],
            ['D', 12, 9],
        ], 'каждая подпись на 10 дальше от центра, ось Y отражена при выводе');
        assert.deepEqual([calls[0].textAlign, calls[0].textBaseline], ['center', 'middle'], 'выравнивание из options');
    });

    QUnit.test('ctx.signVertices: awayFrom — distance по умолчанию 20, above не используется', function (assert) {
        var calls = [];
        var ctx = {
            font: '',
            save: function () {},
            restore: function () {},
            scale: function () {},
            fillText: function (text, x, y) { calls.push({ text: text, x: x, y: y }); },
        };
        CanvasRenderingContext2D.prototype.signVertices.call(ctx, [{ x: 3, y: 4 }], ['A'], { awayFrom: { x: 0, y: 0 }, above: [0] });
        assert.deepEqual(calls, [{ text: 'A', x: 15, y: -20 }], 'distance 20: (3,4) -> (15,20), подпись сверху не применяется');
        assert.throws(function () {
            CanvasRenderingContext2D.prototype.signVertices.call(ctx, [{ x: 3, y: 4 }], ['A'], { awayFrom: { x: 0, y: 0 }, distance: 'далеко' });
        }, /distance/, 'нечисловое distance — ошибка с подсказкой');
    });

    QUnit.test('ctx.signVertices: вершина в самой точке awayFrom — RangeError, ничего не нарисовано', function (assert) {
        var calls = [];
        var ctx = {
            font: '',
            save: function () { calls.push('save'); },
            restore: function () { calls.push('restore'); },
            scale: function () { calls.push('scale'); },
            fillText: function (text) { calls.push(text); },
        };
        var points = [{ x: 3, y: 4 }, { x: 0, y: 0 }, { x: -3, y: 4 }];
        assert.throws(function () {
            CanvasRenderingContext2D.prototype.signVertices.call(ctx, points, ['A', 'O', 'B'], { awayFrom: { x: 0, y: 0 } });
        }, function (e) { return e instanceof RangeError && /вершина 1 \(O\) совпадает с awayFrom/.test(e.message); },
        'RangeError с номером и буквой вершины');
        assert.deepEqual(calls, [], 'ни save(), ни подписей: контекст не тронут');
        CanvasRenderingContext2D.prototype.signVertices.call(ctx, points, ['A', 'O', 'B']);
        assert.equal(calls.filter(function (c) { return c.length === 1; }).length, 3, 'без awayFrom та же вершина подписывается как раньше');
    });

    QUnit.test('ctx.signVertices: awayFrom — по умолчанию буквы по центру, явные textAlign/textBaseline сильнее', function (assert) {
        var calls = [];
        var ctx = {
            font: '', textAlign: 'start', textBaseline: 'alphabetic',
            save: function () {},
            restore: function () {},
            scale: function () {},
            fillText: function () { calls.push([this.textAlign, this.textBaseline]); },
        };
        var points = [{ x: 3, y: 4 }];
        CanvasRenderingContext2D.prototype.signVertices.call(ctx, points, ['A'], { awayFrom: { x: 0, y: 0 } });
        CanvasRenderingContext2D.prototype.signVertices.call(ctx, points, ['A'], { awayFrom: { x: 0, y: 0 }, textAlign: 'left', textBaseline: 'top' });
        ctx.textAlign = 'start';
        ctx.textBaseline = 'alphabetic';
        CanvasRenderingContext2D.prototype.signVertices.call(ctx, points, ['A']);
        assert.deepEqual(calls, [['center', 'middle'], ['left', 'top'], ['start', 'alphabetic']],
            'awayFrom: center/middle; явные опции важнее; без awayFrom выравнивание контекста не трогается');
    });
};
