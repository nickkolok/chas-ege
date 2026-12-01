'use strict';
// Тест: Circle.prototype.boundingPoints.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('Circle: boundingPoints (lib/circle.js)');

    QUnit.test('Circle.prototype.boundingPoints: четыре кардинальные точки на окружности', function (assert) {
        var circle = new Circle(new Point(3, -4), 5);
        var pts = circle.boundingPoints();
        assert.equal(pts.length, 4, 'четыре точки');
        var expected = [[8, -4], [-2, -4], [3, 1], [3, -9]];
        pts.forEach(function (p, i) {
            assert.ok(Math.abs(p.x - expected[i][0]) < 1e-12 && Math.abs(p.y - expected[i][1]) < 1e-12,
                'точка ' + i + ' = (' + expected[i][0] + ', ' + expected[i][1] + ')');
            assert.ok(Math.abs(Math.hypot(p.x - circle.pc.x, p.y - circle.pc.y) - circle.r) < 1e-12,
                'точка ' + i + ' лежит на окружности');
        });
    });
};
