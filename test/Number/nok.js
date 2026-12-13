'use strict';
// Тесты: Number.prototype.nok.

module.exports = function (QUnit) {
    QUnit.module('Number: nok (lib/number.js)');

    QUnit.test('Number.prototype.nok (НОК)', function (assert) {
        assert.equal((12).nok(18), 36, 'НОК(12, 18) = 36');
        assert.equal((7).nok(13), 91, 'НОК(7, 13) = 91');
        assert.equal((4).nok(6), 12, 'НОК(4, 6) = 12');
        assert.equal((5).nok(5), 5, 'НОК(5, 5) = 5');
        assert.equal((-4).nok(6), 12, 'НОК(-4, 6) = 12 (знак не важен)');
        assert.equal((0).nok(5), 0, 'НОК(0, 5) = 0');
        assert.equal((5).nok(0), 0, 'НОК(5, 0) = 0');
    });
};
