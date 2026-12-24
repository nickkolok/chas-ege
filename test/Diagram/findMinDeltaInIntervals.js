'use strict';
// Тест: findMinDeltaInIntervals из lib/diagram.js (загрузка исходника — test/helpers/diagram.js).
const diagram = require('../helpers/diagram.js');

module.exports = function registerDiagramFindMinDeltaTests(QUnit) {
    QUnit.module('Diagram: findMinDeltaInIntervals (lib/diagram.js)');

    QUnit.test('findMinDeltaInIntervals: уникальное самое быстрое падение', function (assert) {
        assert.strictEqual(diagram.findMinDeltaInIntervals([[0, 1, 2], [2, 1, 0], [0, 0]]), 1, 'минимальное приращение -1 во втором интервале');
        assert.strictEqual(diagram.findMinDeltaInIntervals([[0, -2], [0, -2]]), null, 'одинаковое падение — интервал не единственный');
        assert.strictEqual(diagram.findMinDeltaInIntervals([[0, 1, 3], [3, 4, 5], [5, 5, 5]]), 2, 'нулевое приращение — наименьшее');
    });
};
