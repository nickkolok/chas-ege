'use strict';
// Тест: lx_declareClarifiedPhrase (lib/sklon.js) — уточнённая фраза «площадь поверхности»,
// «площадь большого круга» и форма множественного числа уточнения (третий аргумент).
// Раннер уже загрузил бандл (build/lib/chas-lib.js): sklonlxkand и lx_declareClarifiedPhrase — глобальные.

module.exports = function registerSklonClarifiedPhraseTests(QUnit) {
    QUnit.module('sklon: lx_declareClarifiedPhrase (lib/sklon.js)');

    QUnit.test('Без третьего аргумента уточнение не меняется по числам', function (assert) {
        lx_declareClarifiedPhrase('площадь', 'поверхности');
        var p = sklonlxkand('площадь поверхности');
        assert.equal(p.ie, 'площадь поверхности');
        assert.equal(p.re, 'площади поверхности');
        assert.equal(p.ve, 'площадь поверхности');
        assert.equal(p.te, 'площадью поверхности');
        assert.equal(p.rm, 'площадей поверхности');
        assert.equal(p.rod, 1, 'женский род');
        assert.equal(p.odu, 0, 'неодушевлённое');
    });

    QUnit.test('Третий аргумент заменяет уточнение во множественном числе, а не дописывается к нему', function (assert) {
        lx_declareClarifiedPhrase('площадь', 'большого круга', 'больших кругов');
        var p = sklonlxkand('площадь большого круга');
        assert.equal(p.ie, 'площадь большого круга');
        assert.equal(p.re, 'площади большого круга');
        assert.equal(p.te, 'площадью большого круга');
        assert.equal(p.pe, 'площади большого круга');
        assert.equal(p.im, 'площади больших кругов');
        assert.equal(p.rm, 'площадей больших кругов', 'сумма площадей больших кругов двух шаров');
        assert.equal(p.dm, 'площадям больших кругов');
        assert.equal(p.vm, 'площади больших кругов');
        assert.equal(p.tm, 'площадями больших кругов');
        assert.equal(p.pm, 'площадях больших кругов');
    });

    QUnit.test('Уточнение «поверхности» во множественном числе — «поверхностей»', function (assert) {
        lx_declareClarifiedPhrase('площадь', 'поверхности', 'поверхностей');
        var p = sklonlxkand('площадь поверхности');
        assert.equal(p.ie, 'площадь поверхности', 'единственное число не задето');
        assert.equal(p.re, 'площади поверхности');
        assert.equal(p.im, 'площади поверхностей');
        assert.equal(p.rm, 'площадей поверхностей', 'сумма площадей поверхностей двух шаров');
    });

    QUnit.test('Уточнённая фраза от словосочетания из lxsoch', function (assert) {
        lx_declareClarifiedPhrase('полная площадь', 'поверхности', 'поверхностей');
        var p = sklonlxkand('полная площадь поверхности');
        assert.equal(p.ve, 'полную площадь поверхности');
        assert.equal(p.rm, 'полных площадей поверхностей');
    });
};
