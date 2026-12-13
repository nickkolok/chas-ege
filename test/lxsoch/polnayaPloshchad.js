'use strict';
// Тест: словосочетание «полная площадь» в словаре lxsoch (lib/lxsoch.js) — падежи, счётные формы, уточнённая фраза.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): sklonlxkand, chislitlx и lx_declareClarifiedPhrase — глобальные.

module.exports = function registerLxsochPolnayaPloshchadTests(QUnit) {
    QUnit.module('lxsoch: полная площадь (lib/lxsoch.js)');

    QUnit.test('Винительный падеж: полную площадь', function (assert) {
        var p = sklonlxkand('полная площадь');
        assert.equal(p.ie, 'полная площадь');
        assert.equal(p.re, 'полной площади');
        assert.equal(p.ve, 'полную площадь', 'склоняются и прилагательное, и существительное');
        assert.equal(p.te, 'полной площадью');
        assert.equal(p.pe, 'полной площади');
        assert.equal(p.rod, 1, 'женский род');
        assert.equal(p.odu, 0, 'неодушевлённое');
    });

    QUnit.test('Счётные формы', function (assert) {
        assert.equal(chislitlx(1, 'полная площадь'), '1 полная площадь');
        assert.equal(chislitlx(2, 'полная площадь'), '2 полные площади');
        assert.equal(chislitlx(5, 'полная площадь'), '5 полных площадей');
        assert.equal(chislitlx(11, 'полная площадь'), '11 полных площадей');
    });

    QUnit.test('Уточнённая фраза: полную площадь поверхности', function (assert) {
        lx_declareClarifiedPhrase('полная площадь', 'поверхности');
        var p = sklonlxkand('полная площадь поверхности');
        assert.equal(p.ve, 'полную площадь поверхности');
        assert.equal(p.re, 'полной площади поверхности');
    });
};
