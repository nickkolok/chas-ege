'use strict';
// Тест: texOtrezok — TeX-запись числового отрезка.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('func: texOtrezok (lib/func.js)');

    QUnit.test('texOtrezok записывает закрытый промежуток', function (assert) {
        assert.equal(texOtrezok(3, 4), '[3; 4]', 'целые концы');
        assert.equal(texOtrezok(-2, -1), '[-2; -1]', 'отрицательные концы');
        assert.equal(texOtrezok(0, 1), '[0; 1]', 'нулевой конец');
        assert.equal(texOtrezok(1.5, 2.5), '[1.5; 2.5]', 'дробные концы');
        assert.equal(texOtrezok(-5, -5), '[-5; -5]', 'вырожденный отрезок');
    });
};
