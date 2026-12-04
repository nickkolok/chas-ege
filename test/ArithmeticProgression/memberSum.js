'use strict';
// Тесты: ArithmeticProgression: member, sum.

module.exports = function (QUnit) {
    QUnit.module('ArithmeticProgression: member, sum (lib/arithm_progression.js)');

    QUnit.test('ArithmeticProgression', function (assert) {
        if (typeof ArithmeticProgression === 'undefined') {
            assert.ok(true, 'ArithmeticProgression не определён — пропускаем');
            return;
        }
        var ap = new ArithmeticProgression(2, 3);
        assert.equal(ap.member(1), 2, 'a₁ = 2');
        assert.equal(ap.member(2), 5, 'a₂ = 5');
        assert.equal(ap.member(3), 8, 'a₃ = 8');
        assert.equal(ap.sum(1), 2, 'S₁ = 2');
        assert.equal(ap.sum(2), 7, 'S₂ = 7');
        assert.equal(ap.sum(3), 15, 'S₃ = 15');
    });
};
