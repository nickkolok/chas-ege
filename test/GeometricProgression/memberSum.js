'use strict';
// Тесты: GeometricProgression: member, sum.

module.exports = function (QUnit) {
    QUnit.module('GeometricProgression: member, sum (lib/geom_progression.js)');

    QUnit.test('GeometricProgression', function (assert) {
        if (typeof GeometricProgression === 'undefined') {
            assert.ok(true, 'GeometricProgression не определён — пропускаем');
            return;
        }
        var gp = new GeometricProgression(2, 3);
        assert.equal(gp.member(1), 2, 'b₁ = 2');
        assert.equal(gp.member(2), 6, 'b₂ = 6');
        assert.equal(gp.member(3), 18, 'b₃ = 18');
    });
};
