'use strict';
// Тесты: словарь числительных: «три», ё в формах.

module.exports = function (QUnit) {
    QUnit.module('lxchisl: три — ё в формах (lib/lxchisl.js)');

    QUnit.test('«три»: предложный падеж с ё, как остальные формы', function (assert) {
        var tri = sklonlxkand('три');
        assert.equal(tri.r, 'трёх', 'родительный');
        assert.equal(tri.d, 'трём', 'дательный');
        assert.equal(tri.p, 'трёх', 'предложный: была опечатка «трех»');
        assert.equal(sklonlxkand('четыре').p, 'четырёх', 'соседнее числительное для сравнения');
    });
};
