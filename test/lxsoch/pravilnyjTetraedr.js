'use strict';
// Тест: словосочетание «правильный тетраэдр» в словаре lxsoch (lib/lxsoch.js) — падежи и счётные формы.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): sklonlxkand и chislitlx — глобальные.

module.exports = function registerLxsochPravilnyjTetraedrTests(QUnit) {
    QUnit.module('lxsoch: правильный тетраэдр (lib/lxsoch.js)');

    QUnit.test('Родительный падеж: правильного тетраэдра', function (assert) {
        var t = sklonlxkand('правильный тетраэдр');
        assert.equal(t.ie, 'правильный тетраэдр');
        assert.equal(t.re, 'правильного тетраэдра', 'склоняются и прилагательное, и существительное');
        assert.equal(t.de, 'правильному тетраэдру');
        assert.equal(t.ve, 'правильный тетраэдр', 'неодушевлённое: винительный = именительный');
        assert.equal(t.te, 'правильным тетраэдром');
        assert.equal(t.pe, 'правильном тетраэдре');
        assert.equal(t.rod, 0, 'мужской род');
        assert.equal(t.odu, 0, 'неодушевлённое');
    });

    QUnit.test('Счётные формы и множественное число', function (assert) {
        assert.equal(chislitlx(1, 'правильный тетраэдр'), '1 правильный тетраэдр');
        assert.equal(chislitlx(2, 'правильный тетраэдр'), '2 правильных тетраэдра');
        assert.equal(chislitlx(5, 'правильный тетраэдр'), '5 правильных тетраэдров');
        assert.equal(chislitlx(11, 'правильный тетраэдр'), '11 правильных тетраэдров');
        assert.equal(chislitlx(21, 'правильный тетраэдр'), '21 правильный тетраэдр');
        var t = sklonlxkand('правильный тетраэдр');
        assert.equal(t.im, 'правильные тетраэдры');
        assert.equal(t.rm, 'правильных тетраэдров');
        assert.equal(t.tm, 'правильными тетраэдрами');
        assert.equal(t.pm, 'правильных тетраэдрах');
    });
};
