'use strict';
// Тесты: Number.prototype.chislitlx: проброс аргументов.

module.exports = function (QUnit) {
    QUnit.module('Number: chislitlx (lib/number.js)');

    QUnit.test('chislitlx: separator доходит до функции', function (assert) {
        assert.equal((2).chislitlx('метр'), '2 метра', 'без разделителя — как раньше');
        assert.equal((2).chislitlx('метр', '$'), '$ 2 $ метра', 'падеж и флаги работают');
        assert.equal((2).chislitlx('метр', '$', '~'), '$ 2 $~метра', 'separator пробрасывается');
        assert.equal((2).chislitlx('метр', '$', '~'), chislitlx(2, 'метр', '$', '~'), 'обёртка совпадает с функцией');
    });
};
