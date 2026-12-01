'use strict';
// Тест: allSignPairs — комбинации знаков.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('func: allSignPairs (lib/func.js)');

    QUnit.test('allSignPairs даёт все четыре комбинации знаков и новый массив', function (assert) {
        assert.deepEqual(allSignPairs(), [[1, 1], [1, -1], [-1, 1], [-1, -1]], 'все комбинации знаков двух коэффициентов');
        assert.notStrictEqual(allSignPairs(), allSignPairs(), 'каждый вызов - новый массив');
    });
};
