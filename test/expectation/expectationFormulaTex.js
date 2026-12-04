'use strict';
// Тест: expectationFormulaTex — TeX-запись матожидания.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('expectation: expectationFormulaTex (lib/expectation.js)');

    QUnit.test('expectationFormulaTex: TeX-запись матожидания', function (assert) {
        var f = expectationFormulaTex([2000, 3000], [10, 6]);
        assert.ok(f.indexOf('M(X) = ') === 0, 'начинается с M(X)');
        assert.ok(f.indexOf('\\cdot') !== -1, 'есть \\cdot');
        assert.ok(f.indexOf('\\frac{10}{16}') !== -1, 'дробь через texfrac');
        assert.ok(f.indexOf(' = ' + (2000*10 + 3000*6)/16) !== -1, 'итог = среднее взвешенное');
        assert.strictEqual(f.indexOf('\x0c'), -1, 'нет управляющих символов');
    });
};
