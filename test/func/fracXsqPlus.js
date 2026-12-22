'use strict';
// Тест: fracXsqPlus из lib/func.js — сборка дроби x/(x^2+a^2) с выбором ориентации.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('func: fracXsqPlus — дробь x/(x^2+a^2) (lib/func.js)');

    QUnit.test('x в числителе (fracx=false)', function (assert) {
        assert.equal(fracXsqPlus(3, false), 'x/(x^2 + 9)', 'a=3');
        assert.equal(fracXsqPlus(1, false), 'x/(x^2 + 1)', 'a=1');
        assert.equal(fracXsqPlus(14, false), 'x/(x^2 + 196)', 'a=14');
    });

    QUnit.test('x в знаменателе (fracx=true)', function (assert) {
        assert.equal(fracXsqPlus(3, true), '(x^2 + 9)/x', 'a=3');
        assert.equal(fracXsqPlus(6, true), '(x^2 + 36)/x', 'a=6');
    });

    QUnit.test('индекс preference 0/1 как флаг ориентации', function (assert) {
        assert.equal(fracXsqPlus(5, 0), 'x/(x^2 + 25)', 'rand=0 -> xfrac');
        assert.equal(fracXsqPlus(5, 1), '(x^2 + 25)/x', 'rand=1 -> fracx');
    });

    QUnit.test('совпадает с ручной сборкой из шаблонов 77467/77470', function (assert) {
        [1, 2, 7, 14, 20].forEach(function (a) {
            [0, 1].forEach(function (rand) {
                var parts = ['x', '(x^2 + ' + a * a + ')'];
                var expected = (!rand ? parts : parts.reverse()).join('/');
                assert.equal(fracXsqPlus(a, rand), expected, 'a=' + a + ', rand=' + rand);
            });
        });
    });
};
