'use strict';
// Тест: eulerDiagramValues.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('euler_diagram: eulerDiagramValues (lib/euler_diagram.js)');

    QUnit.test('eulerDiagramValues: 3–4 значения от 1 до 9, каждое повторяется 2–5 раз', function (assert) {
        for (var attempt = 0; attempt < 20; attempt++) {
            var data = eulerDiagramValues(2, 5);
            var unique = data.uniqueValues;
            var xs = data.xValues;
            assert.ok(unique.length === 3 || unique.length === 4, 'уникальных значений 3 или 4');
            assert.equal(new Set(unique).size, unique.length, 'значения не повторяются');
            assert.ok(unique.every(function (v) { return v >= 1 && v <= 9; }), 'значения от 1 до 9');
            assert.equal(new Set(xs).size, unique.length, 'в списке исходов те же значения');
            unique.forEach(function (v) {
                var count = xs.filter(function (x) { return x === v; }).length;
                assert.ok(count >= 2 && count <= 5, 'значение ' + v + ' встретилось ' + count + ' раз');
            });
        }
    });
};
