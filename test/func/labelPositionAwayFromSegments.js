'use strict';
// Тесты: labelPositionAwayFromSegments — подпись в стороне от отрезков.

module.exports = function (QUnit) {
    QUnit.module('func: labelPositionAwayFromSegments (lib/func.js)');

    function assertPointClose(assert, actual, expected, message) {
        assert.ok(Math.abs(actual.x - expected.x) < 1e-12 && Math.abs(actual.y - expected.y) < 1e-12,
            message + ': ожидалось (' + expected.x + ', ' + expected.y + '), получено (' + actual.x + ', ' + actual.y + ')');
    }

    QUnit.test('labelPositionAwayFromSegments: направление с наибольшим зазором до отрезков', function (assert) {
        var below = [[{ x: -100, y: -10 }, { x: 100, y: -10 }]];
        assertPointClose(assert, labelPositionAwayFromSegments({ x: 0, y: 0 }, below, 20), { x: 0, y: 20 }, 'отрезок снизу — подпись сверху');
        assertPointClose(assert, labelPositionAwayFromSegments({ x: 0, y: 0 }, below, 5), { x: 0, y: 5 }, 'distance задаёт отступ');
        assertPointClose(assert, labelPositionAwayFromSegments({ x: 3, y: 4 }, below, 20, 4), { x: 3, y: 24 }, 'отсчёт от point, directions = 4');
    });

    QUnit.test('labelPositionAwayFromSegments: неверные distance и directions', function (assert) {
        var below = [[{ x: -100, y: -10 }, { x: 100, y: -10 }]];
        assert.throws(function () { labelPositionAwayFromSegments({ x: 0, y: 0 }, below); }, TypeError, 'без distance');
        assert.throws(function () { labelPositionAwayFromSegments({ x: 0, y: 0 }, below, NaN); }, TypeError, 'distance = NaN');
        assert.throws(function () { labelPositionAwayFromSegments({ x: 0, y: 0 }, below, 20, 0); }, RangeError, 'directions = 0');
        assert.throws(function () { labelPositionAwayFromSegments({ x: 0, y: 0 }, below, 20, -4); }, RangeError, 'directions < 0');
        assert.throws(function () { labelPositionAwayFromSegments({ x: 0, y: 0 }, below, 20, 2.5); }, RangeError, 'directions не целое');
    });

    QUnit.test('labelPositionAwayFromSegments: при равенстве — первое направление', function (assert) {
        var symmetric = [[{ x: -100, y: -10 }, { x: 100, y: -10 }], [{ x: -100, y: 10 }, { x: 100, y: 10 }]];
        assertPointClose(assert, labelPositionAwayFromSegments({ x: 0, y: 0 }, symmetric, 20), { x: 20, y: 0 }, 'симметрия — направление k = 0');
    });

    QUnit.test('labelPositionAwayFromSegments: зазоры сравниваются с допуском', function (assert) {
        // Короткий отрезок за каждым из четырёх направлений: зазор направления 0 — 5,
        // направления 1 — 5 + delta, направлений 2 и 3 — 1
        function segmentsWithDelta(delta) {
            return [
                [{ x: 25, y: -1 }, { x: 25, y: 1 }],
                [{ x: -1, y: 25 + delta }, { x: 1, y: 25 + delta }],
                [{ x: -21, y: -1 }, { x: -21, y: 1 }],
                [{ x: -1, y: -21 }, { x: 1, y: -21 }],
            ];
        }
        assertPointClose(assert, labelPositionAwayFromSegments({ x: 0, y: 0 }, segmentsWithDelta(1e-12), 20, 4), { x: 20, y: 0 },
            'разница меньше допуска — равенство, первое направление');
        assertPointClose(assert, labelPositionAwayFromSegments({ x: 0, y: 0 }, segmentsWithDelta(1e-6), 20, 4), { x: 0, y: 20 },
            'разница больше допуска — направление с большим зазором');
    });
};
