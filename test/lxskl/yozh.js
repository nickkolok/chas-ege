'use strict';
// Тест: окончания -бёж, -вёж, -дёж, -лёж, -пёж, -рёж, -тёж в lxskl (lib/lxskl.js) — неодушевлённые,
// ё в косвенных падежах — е. Без них несловарное «чертёж» находило lx['ёж'] и становилось одушевлённым.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): chislitlx и sklonlxkand — глобальные.

module.exports = function registerLxsklYozhTests(QUnit) {
    QUnit.module('lxskl: неодушевлённые на -ёж (lib/lxskl.js)');

    QUnit.test('чертёж: неодушевлённое, ё в косвенных падежах — е', function (assert) {
        var w = sklonlxkand('чертёж');
        assert.equal(w.re, 'чертежа');
        assert.equal(w.ve, 'чертёж', 'вижу чертёж, а не «чертежа»');
        assert.equal(w.te, 'чертежом');
        assert.equal(w.im, 'чертежи');
        assert.equal(w.rm, 'чертежей');
        assert.equal(w.vm, 'чертежи', 'вижу чертежи, а не «чертежей»');
        assert.equal(w.odu, 0, 'неодушевлённое');
        assert.equal(w.rod, 0, 'мужской род');
    });

    QUnit.test('Счётные формы и винительный', function (assert) {
        assert.equal(chislitlx(1, 'платёж'), '1 платёж');
        assert.equal(chislitlx(3, 'платёж'), '3 платежа');
        assert.equal(chislitlx(5, 'платёж'), '5 платежей');
        assert.equal(chislitlx(21, 'платёж'), '21 платёж');
        assert.equal(chislitlx(3, 'чертёж', 'v'), '3 чертежа', 'начертил три чертежа');
        assert.equal(chislitlx(1, 'грабёж', 'v'), '1 грабёж', 'раскрыл один грабёж');
    });

    QUnit.test('Все окончания: -бёж, -вёж, -дёж, -лёж, -пёж, -рёж, -тёж', function (assert) {
        var words = {
            'грабёж': 'грабежа', 'долбёж': 'долбежа', 'правёж': 'правежа', 'падёж': 'падежа',
            'делёж': 'дележа', 'крепёж': 'крепежа', 'зубрёж': 'зубрежа', 'кутёж': 'кутежа',
        };
        Object.keys(words).forEach(function (w) {
            var s = sklonlxkand(w);
            assert.deepEqual([s.re, s.ve, s.odu], [words[w], w, 0], w);
        });
    });

    QUnit.test('Сам «ёж» — по-прежнему одушевлённый (lx)', function (assert) {
        assert.equal(sklonlxkand('ёж').ve, 'ежа', 'вижу ежа');
        assert.equal(sklonlxkand('ёж').odu, 1);
    });
};
