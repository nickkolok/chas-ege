'use strict';
// Тест: доменные физические постоянные из lib/osnmas.js.
// Раннер уже загрузил бандл (build/lib/chas-lib.js), window — глобальный,
// поэтому проверяется то, что реально достаётся шаблону, а не текст файла:
// заодно видно, что osnmas.js попал в бандл.

module.exports = function registerPhysicalConstantsTests(QUnit) {
    QUnit.module('osnmas: physicalConstants (lib/osnmas.js)');

    QUnit.test('physicalConstants доступны шаблону через window', function(assert) {
        assert.strictEqual(typeof window.physicalConstants, 'object', 'объект есть в window');
        assert.notStrictEqual(window.physicalConstants, null, 'не null');
    });

    QUnit.test('g — ускорение свободного падения, принятое в задачах: 10 м/с²', function(assert) {
        assert.strictEqual(window.physicalConstants.g, 10, 'g = 10');
    });

    QUnit.test('все постоянные — конечные положительные числа', function(assert) {
        const values = Object.keys(window.physicalConstants).map(function(key) {
            return window.physicalConstants[key];
        });
        assert.ok(values.length > 0, 'есть хотя бы одна постоянная');
        values.forEach(function(value, i) {
            assert.strictEqual(typeof value, 'number', 'значение ' + i + ' — число');
            assert.ok(isFinite(value) && value > 0, 'значение ' + i + ' конечно и положительно');
        });
    });
};
