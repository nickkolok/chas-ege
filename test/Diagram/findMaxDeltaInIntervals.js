'use strict';
// Тест: findMaxDeltaInIntervals из lib/diagram.js (загрузка исходника — test/helpers/diagram.js).
const diagram = require('../helpers/diagram.js');

module.exports = function registerDiagramFindMaxDeltaTests(QUnit) {
    QUnit.module('Diagram: findMaxDeltaInIntervals (lib/diagram.js)');

    QUnit.test('findMaxDeltaInIntervals: уникальный самый быстрый рост', function (assert) {
        assert.strictEqual(diagram.findMaxDeltaInIntervals([[0, 1, 3], [3, 4, 5], [5, 5, 5]]), 0, 'максимальное приращение 2 в первом интервале');
        assert.strictEqual(diagram.findMaxDeltaInIntervals([[0, 2], [0, 2]]), null, 'одинаковый рост — интервал не единственный');
        assert.strictEqual(diagram.findMaxDeltaInIntervals([[5], [3]]), null, 'нет приращений');
        assert.strictEqual(diagram.findMaxDeltaInIntervals([[0, 5], [7]]), 0, 'интервал без приращений не участвует');
    });
};
