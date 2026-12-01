'use strict';
// Тест: graph9AdrawParametric — ломаная по параметру.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('func: graph9AdrawParametric (lib/func.js)');

    QUnit.test('ломаная по параметру: moveTo в начальной точке, lineTo по шагам, один stroke', function (assert) {
        assert.ok(typeof graph9AdrawParametric === 'function', 'функция graph9AdrawParametric определена');
        var moves = [], lines = [], strokes = 0, begins = 0;
        var ctx = {
            beginPath: function () { begins++; },
            moveTo: function () { moves.push(Array.prototype.slice.call(arguments)); },
            lineTo: function () { lines.push(Array.prototype.slice.call(arguments)); },
            stroke: function () { strokes++; },
        };
        graph9AdrawParametric(ctx, function (t) { return t * t; }, function (t) { return 2 * t; }, { minT: 0, maxT: 2, segments: 4 });
        assert.equal(begins, 1, 'один beginPath');
        assert.deepEqual(moves[0], [0, 0], 'moveTo в (fx(minT), fy(minT))');
        assert.equal(lines.length, 4, 'по одному lineTo на каждый из 4 отрезков');
        assert.deepEqual(lines[3], [4, 4], 'последняя точка (fx(maxT), fy(maxT))');
        assert.equal(strokes, 1, 'один stroke');
    });
};
