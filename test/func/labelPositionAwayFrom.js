'use strict';
// Тесты: labelPositionAwayFrom — положение подписи точки.

module.exports = function (QUnit) {
    QUnit.module('func: labelPositionAwayFrom (lib/func.js)');

    function assertPointClose(assert, actual, expected, message) {
        assert.ok(Math.abs(actual.x - expected.x) < 1e-12 && Math.abs(actual.y - expected.y) < 1e-12,
            message + ': ожидалось (' + expected.x + ', ' + expected.y + '), получено (' + actual.x + ', ' + actual.y + ')');
    }

    QUnit.test('labelPositionAwayFrom: подпись отодвигается от точки from', function (assert) {
        assertPointClose(assert, labelPositionAwayFrom({ x: 3, y: 4 }, { x: 0, y: 0 }, 10), { x: 9, y: 12 }, 'наружу от начала координат');
        assertPointClose(assert, labelPositionAwayFrom({ x: -2, y: 1 }, { x: -2, y: 5 }, 3), { x: -2, y: -2 }, 'вниз от точки выше');
    });
};
