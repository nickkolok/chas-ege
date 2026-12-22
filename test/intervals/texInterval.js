'use strict';
// Тест: texInterval — TeX-запись промежутка.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('intervals: texInterval (lib/intervals.js)');

    QUnit.test('texInterval: открытые и закрытые концы', function (assert) {
        assert.equal(texInterval(0, 5), '(0;5)', 'по умолчанию оба конца открыты');
        assert.equal(texInterval(-3, 4, true, true), '[-3;4]', 'отрезок');
        assert.equal(texInterval(0, 5, true, false), '[0;5)', 'полуинтервал [;)');
        assert.equal(texInterval(0, 5, false, true), '(0;5]', 'полуинтервал (;]');
        assert.equal(texInterval(0, '\\frac{1}{5}'), '(0;\\frac{1}{5})', 'строковый конец');
    });
};
