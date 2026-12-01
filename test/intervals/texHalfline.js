'use strict';
// Тест: texHalfline — TeX-запись луча.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('intervals: texHalfline (lib/intervals.js)');

    QUnit.test('texHalfline: лучи вправо и влево', function (assert) {
        assert.equal(texHalfline(5, true, false), '(5;+\\infty)', 'открытый луч вправо');
        assert.equal(texHalfline(5, true, true), '[5;+\\infty)', 'закрытый луч вправо');
        assert.equal(texHalfline(0, false, false), '(-\\infty;0)', 'открытый луч влево');
        assert.equal(texHalfline(0, false, true), '(-\\infty;0]', 'закрытый луч влево');
        assert.equal(texHalfline('\\frac{1}{5}', true, false), '(\\frac{1}{5};+\\infty)', 'строковая граница');
    });
};
