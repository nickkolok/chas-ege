'use strict';
// Тест: coordAxis_integerTicks — целые засечки координатной оси.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('func: coordAxis_integerTicks (lib/func.js)');

    QUnit.test('coordAxis_integerTicks: целые засечки с подписью под осью', function (assert) {
        var ticks = coordAxis_integerTicks(-2, 2);
        assert.equal(ticks.length, 5, 'от -2 до 2 — пять засечек');
        assert.deepEqual(ticks.map(function (p) { return p.value; }), [-2, -1, 0, 1, 2], 'целые значения по возрастанию');
        assert.deepEqual(ticks.map(function (p) { return p.label; }), ['-2', '-1', '0', '1', '2'], 'подписи — строки');
        assert.ok(ticks.every(function (p) { return p.mark === 'line' && p.labelPos === 'underAxis'; }), 'засечка line, подпись underAxis');
        assert.deepEqual(coordAxis_integerTicks(1.2, 3.8).map(function (p) { return p.value; }), [2, 3], 'дробные границы округляются до целых');
        assert.deepEqual(coordAxis_integerTicks(3, 1), [], 'перевёрнутый диапазон пуст');
    });
};
