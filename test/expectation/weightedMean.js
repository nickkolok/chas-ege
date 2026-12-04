'use strict';
// Тест: weightedMean — среднее взвешенное.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('expectation: weightedMean (lib/expectation.js)');

    QUnit.test('weightedMean: среднее взвешенное', function (assert) {
        assert.equal(weightedMean([1, 2, 5], [10, 20, 30]), (1*10 + 2*20 + 5*30)/60, 'определение');
        assert.equal(weightedMean([2, 4], [1, 1]), 3, 'равные веса = обычное среднее');
        assert.equal(weightedMean([7], [5]), 7, 'один элемент');
        assert.ok(Math.abs(weightedMean([1, 2, 5, 10, 0.5], [19, 15, 5, 11, 7]) - 187.5/57) < 1e-12, 'дробное значение');
    });
};
