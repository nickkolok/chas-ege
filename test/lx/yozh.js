'use strict';
// Тест: слово «ёж» в словаре lx (lib/lx.js) — безударная е в косвенных падежах, одушевлённость.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): chislitlx и sklonlxkand — глобальные.

module.exports = function registerLxYozhTests(QUnit) {
    QUnit.module('lx: ёж (lib/lx.js)');

    QUnit.test('ёж: безударная е в косвенных падежах (ежа, ежей)', function (assert) {
        assert.equal(chislitlx(1, 'ёж'), '1 ёж');
        assert.equal(chislitlx(2, 'ёж'), '2 ежа');
        assert.equal(chislitlx(5, 'ёж'), '5 ежей');
        assert.equal(chislitlx(11, 'ёж'), '11 ежей');
        assert.equal(chislitlx(21, 'ёж'), '21 ёж');
        assert.equal(chislitlx(34, 'ёж'), '34 ежа');
    });

    QUnit.test('ёж: одушевлённый, винительный падеж', function (assert) {
        assert.equal(chislitlx(1, 'ёж', 'v'), '1 ежа');
        assert.equal(chislitlx(2, 'ёж', 'v'), '2 ежей', 'вижу двух ежей: одушевлённое, 2–4 — как родительный');
        assert.equal(chislitlx(4, 'ёж', 'v'), '4 ежей');
        assert.equal(chislitlx(22, 'ёж', 'v'), '22 ежа', 'вижу двадцать два ежа: составное — как именительный');
        assert.equal(chislitlx(5, 'ёж', 'v'), '5 ежей');
        assert.equal(chislitlx(21, 'ёж', 'v'), '21 ежа');
        var e = sklonlxkand('ёж');
        assert.equal(e.rod, 0, 'мужской род');
        assert.equal(e.odu, 1, 'одушевлённое');
        assert.equal(e.vm, 'ежей');
    });
};
