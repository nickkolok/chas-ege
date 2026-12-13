'use strict';
// Тесты: Number.prototype.nod (и nok с несколькими аргументами).

module.exports = function (QUnit) {
    QUnit.module('Number: nod (lib/number.js)');

    QUnit.test('Number.prototype.nod (НОД)', function (assert) {
        assert.equal((12).nod(18), 6, 'НОД(12, 18) = 6');
        assert.equal((7).nod(13), 1, 'НОД(7, 13) = 1');
        assert.equal((0).nod(5), 5, 'НОД(0, 5) = 5');
    });

    QUnit.test('nod и nok: несколько аргументов', function (assert) {
        assert.equal((12).nod(18, 30), 6, 'НОД(12, 18, 30) = 6');
        assert.equal((12).nod(18, 30, 7), 1, 'НОД(12, 18, 30, 7) = 1');
        assert.equal((-12).nod(18, -30), 6, 'знаки не важны');
        assert.equal((4).nok(6, 10), 60, 'НОК(4, 6, 10) = 60');
        assert.equal((2).nok(3, 4, 5), 60, 'НОК(2, 3, 4, 5) = 60');
        assert.equal((4).nok(6, 0), 0, 'ноль среди аргументов — НОК 0');
    });
};
