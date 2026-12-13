'use strict';
// Тест: слово «ребро» в словаре lx (lib/lx.js) — мн. ч. с ё (рёбра, рёбер) и беглая гласная в род. мн.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): chislitlx и sklonlxkand — глобальные.

module.exports = function registerLxRebroTests(QUnit) {
    QUnit.module('lx: ребро (lib/lx.js)');

    QUnit.test('ребро: счётные формы — 8 рёбер, а не «8 ребр»', function (assert) {
        assert.equal(chislitlx(1, 'ребро'), '1 ребро');
        assert.equal(chislitlx(2, 'ребро'), '2 ребра', 'два ребра — род. ед., без ё');
        assert.equal(chislitlx(6, 'ребро'), '6 рёбер');
        assert.equal(chislitlx(12, 'ребро'), '12 рёбер');
        assert.equal(chislitlx(21, 'ребро'), '21 ребро');
    });

    QUnit.test('ребро: падежи — ед. ч. с е, мн. ч. с ё', function (assert) {
        var r = sklonlxkand('ребро');
        assert.equal(r.re, 'ребра', 'длина ребра');
        assert.equal(r.te, 'ребром');
        assert.equal(r.im, 'рёбра', 'все его рёбра');
        assert.equal(r.vm, 'рёбра', 'увеличить все рёбра');
        assert.equal(r.rm, 'рёбер');
        assert.equal(r.dm, 'рёбрам');
        assert.equal(r.tm, 'рёбрами');
        assert.equal(r.pm, 'рёбрах');
        assert.equal(r.rod, 2, 'средний род');
        assert.equal(r.odu, 0, 'неодушевлённое');
    });

    QUnit.test('«серебро» кончается на «ребро»: формы ед. ч. — те же, что у окончания', function (assert) {
        var s = sklonlxkand('серебро');
        assert.equal(s.re, 'серебра', 'сплав серебра');
        assert.equal(s.te, 'серебром');
        assert.equal(s.pe, 'серебре');
    });
};
