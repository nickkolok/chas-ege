'use strict';
// Тест: словосочетания «большая фишка» и «маленькая фишка» в словаре lxsoch (lib/lxsoch.js) —
// падежи и счётные формы (склоняются и прилагательное, и существительное).
// Раннер уже загрузил бандл (build/lib/chas-lib.js): sklonlxkand, chislitlx — глобальные.

module.exports = function registerLxsochFishkaTests(QUnit) {
    QUnit.module('lxsoch: большая фишка, маленькая фишка (lib/lxsoch.js)');

    QUnit.test('Падежи: большая фишка', function (assert) {
        var p = sklonlxkand('большая фишка');
        assert.equal(p.ie, 'большая фишка');
        assert.equal(p.re, 'большой фишки');
        assert.equal(p.ve, 'большую фишку', 'склоняются и прилагательное, и существительное');
        assert.equal(p.te, 'большой фишкой');
        assert.equal(p.pe, 'большой фишке');
        assert.equal(p.rm, 'больших фишек');
        assert.equal(p.rod, 1, 'женский род');
        assert.equal(p.odu, 0, 'неодушевлённое');
    });

    QUnit.test('Счётные формы: большая фишка (винительный)', function (assert) {
        assert.equal(chislitlx(1, 'большая фишка', 'v'), '1 большую фишку');
        assert.equal(chislitlx(2, 'большая фишка', 'v'), '2 большие фишки');
        assert.equal(chislitlx(5, 'большая фишка', 'v'), '5 больших фишек');
        assert.equal(chislitlx(11, 'большая фишка', 'v'), '11 больших фишек');
        assert.equal(chislitlx(21, 'большая фишка', 'v'), '21 большую фишку');
    });

    QUnit.test('Счётные формы: маленькая фишка (винительный)', function (assert) {
        assert.equal(chislitlx(2, 'маленькая фишка', 'v'), '2 маленькие фишки');
        assert.equal(chislitlx(4, 'маленькая фишка', 'v'), '4 маленькие фишки');
        assert.equal(chislitlx(5, 'маленькая фишка', 'v'), '5 маленьких фишек');
        assert.equal(chislitlx(13, 'маленькая фишка', 'v'), '13 маленьких фишек');
    });
};
