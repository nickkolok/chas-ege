'use strict';
// Тест: intervalDeltas из lib/diagram.js (загрузка исходника — test/helpers/diagram.js).
const diagram = require('../helpers/diagram.js');

module.exports = function registerDiagramIntervalDeltasTests(QUnit) {
    QUnit.module('Diagram: intervalDeltas (lib/diagram.js)');

    QUnit.test('intervalDeltas: приращения соседних значений', function (assert) {
        assert.deepEqual(diagram.intervalDeltas([0, 1, 3, 6]), [1, 2, 3], 'возрастающий интервал');
        assert.deepEqual(diagram.intervalDeltas([5, 5, 5]), [0, 0], 'постоянный интервал');
        assert.deepEqual(diagram.intervalDeltas([7]), [], 'одно значение — приращений нет');
        assert.deepEqual(diagram.intervalDeltas([]), [], 'пустой интервал');
    });
};
