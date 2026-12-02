'use strict';
// Тест: «-йка» — окончание в lxskl (lib/lxskl.js), а не слово словаря lx.
// Статья стояла в lxskl.js как lx['йка'] (коммит «Просклоняли: -йка», 2016): склонение слов на -йка
// от этого не зависело — sklonlxkand на каждой длине окончания смотрит и lx, и lxskl, — но «йка»
// считалась словом lx (например, в счётчике слов sh/sklon1.js).
// Раннер уже загрузил бандл (build/lib/chas-lib.js): lx, chislitlx и sklonlxkand — глобальные
// (lxskl в окружение тестов не выносится: что окончание на месте, видно по склонению ниже —
// без него «гайка» шла бы по более короткому окончанию, и родительный мн. ч. был бы не «гаек»).

module.exports = function registerLxsklYkaTests(QUnit) {
    QUnit.module('lxskl: окончание -йка (lib/lxskl.js)');

    QUnit.test('«йка» — не слово словаря lx', function (assert) {
        assert.notOk(Object.prototype.hasOwnProperty.call(lx, 'йка'), 'lx[\'йка\'] нет');
    });

    QUnit.test('Несловарные слова на -йка склоняются по окончанию -йка', function (assert) {
        var w = sklonlxkand('гайка');
        assert.equal(w.re, 'гайки');
        assert.equal(w.ve, 'гайку');
        assert.equal(w.te, 'гайкой');
        assert.equal(w.rm, 'гаек', 'беглая гласная: гаек');
        assert.equal(w.dm, 'гайкам');
        assert.equal(w.rod, 1, 'женский род');
        assert.equal(sklonlxkand('скамейка').rm, 'скамеек');
        assert.equal(chislitlx(5, 'батарейка'), '5 батареек');
        assert.equal(chislitlx(3, 'лейка', 'v'), '3 лейки', 'купила три лейки');
    });
};
