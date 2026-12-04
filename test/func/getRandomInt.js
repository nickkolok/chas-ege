'use strict';
// Тесты: getRandomInt.

module.exports = function (QUnit) {
    QUnit.module('func: getRandomInt (lib/func.js)');

    QUnit.test('getRandomInt', function (assert) {
        for (var i = 0; i < 50; i++) {
            var val = getRandomInt(1, 10);
            assert.ok(val >= 1 && val <= 10, 'getRandomInt(1,10) = ' + val);
        }
    });
};
