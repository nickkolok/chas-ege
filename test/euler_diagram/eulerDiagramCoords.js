'use strict';
// Тест: eulerDiagramCoords.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('euler_diagram: eulerDiagramCoords (lib/euler_diagram.js)');

    QUnit.test('eulerDiagramCoords: неповторяющиеся x с шагом 1.5 и целые y от -6 до 6', function (assert) {
        var coords = eulerDiagramCoords(6, -8, 7);
        assert.equal(coords.length, 6, 'координат столько же, сколько точек');
        var xs = coords.map(function (p) { return p[0]; });
        var ys = coords.map(function (p) { return p[1]; });
        assert.equal(new Set(xs).size, 6, 'координаты x не повторяются');
        assert.equal(new Set(ys).size, 6, 'координаты y не повторяются');
        xs.forEach(function (x) {
            assert.ok(x >= -8 && x <= 7, 'x в заданном диапазоне: ' + x);
            assert.ok(Math.abs((x + 8) / 1.5 - Math.round((x + 8) / 1.5)) < 1e-9, 'x отличается от minX на кратное 1.5: ' + x);
        });
        ys.forEach(function (y) {
            assert.ok(y >= -6 && y <= 6 && y === Math.round(y), 'y — целое от -6 до 6: ' + y);
        });
    });
};
