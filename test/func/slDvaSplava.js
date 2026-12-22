'use strict';
// Тест: slDvaSplava — данные задачи о смешивании двух сплавов.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('func: slDvaSplava (lib/func.js)');

    QUnit.test('slDvaSplava: диапазоны, порядок масс, концентрация смеси', function (assert) {
        for (var largestMass = 0; largestMass <= 1; largestMass++) {
            for (var i = 0; i < 200; i++) {
                var d = null;
                for (var t = 0; t < 10000 && d === null; t++) {
                    try {
                        d = slDvaSplava(largestMass);
                    } catch (e) {
                        // genAssertZ1000 отбраковал слишком дробную концентрацию — перегенерация
                    }
                }
                assert.ok(d !== null, 'данные сгенерированы (largestMass=' + largestMass + ')');
                if (d === null) { continue; }
                assert.ok(d.massFirst >= 10 && d.massFirst <= 99, 'massFirst в [10, 99]');
                assert.ok(d.massSecond >= 1 - 1e-9 && d.massSecond <= 2 * d.massFirst - 1 + 1e-9, 'massSecond в допустимом диапазоне');
                assert.notEqual(d.massSecond, d.massFirst, 'массы различны');
                assert.ok(largestMass === 1 ? d.massFirst > d.massSecond : d.massSecond > d.massFirst,
                    'порядок масс соответствует largestMass=' + largestMass);
                assert.ok(Math.abs(d.massThird - (d.massFirst + d.massSecond)) < 1e-9, 'massThird — сумма масс');
                assert.ok(Math.abs(d.massDifference - Math.abs(d.massFirst - d.massSecond)) < 1e-9, 'massDifference — модуль разности');
                assert.ok(d.percentFirst >= 1 && d.percentFirst <= 50, 'percentFirst в [1, 50]');
                assert.ok(d.percentSecond >= 1 && d.percentSecond <= 50, 'percentSecond в [1, 50]');
                assert.notEqual(d.percentFirst, d.percentSecond, 'концентрации различны');
                var mix = (d.massFirst * d.percentFirst + d.massSecond * d.percentSecond) / (d.massFirst + d.massSecond);
                assert.ok(Math.abs(d.percentThird - mix) < 1e-9, 'percentThird — концентрация смеси');
                assert.ok(Math.abs(d.percentThird * 1000 - Math.round(d.percentThird * 1000)) < 1e-6, 'percentThird: не более 3 знаков после запятой');
            }
        }
    });
};
