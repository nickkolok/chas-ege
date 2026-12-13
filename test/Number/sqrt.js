'use strict';
// Тесты: Number.prototype.sqrt.

module.exports = function (QUnit) {
    QUnit.module('Number: sqrt (lib/number_math.js)');

    QUnit.test('Number.prototype.sqrt', function (assert) {
        assert.equal((9).sqrt(), 3, '√9 = 3');
        assert.equal((0).sqrt(), 0, '√0 = 0');
        assert.equal((16).sqrt(), 4, '√16 = 4');
        assert.equal((100).sqrt(), 10, '√100 = 10');
    });
};
