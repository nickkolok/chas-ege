'use strict';
// Тест: texSigns — знаки коэффициентов в TeX.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('func: texSigns (lib/func.js)');

    QUnit.test('texSigns записывает знаки коэффициентов в TeX', function (assert) {
        assert.equal(texSigns(['k', 'b'], [2, -1]), '$k>0,\\quad b<0$', 'знаки k и b');
        assert.equal(texSigns(['a', 'c'], [-0.5, 3]), '$a<0,\\quad c>0$', 'знаки a и c');
        assert.equal(texSigns(['a'], [0]), '$a=0$', 'ноль');
    });
};
