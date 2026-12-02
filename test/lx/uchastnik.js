'use strict';
// Тест: слово «участник» в словаре lx (lib/lx.js) — одушевлённое: винительный = родительный.
// Винительный при 2, 3, 4 («двух участников») — правило chislitlx, его проверяет test/func/chislitlx.js (#3872).
// Раннер уже загрузил бандл (build/lib/chas-lib.js): chislitlx и sklonlxkand — глобальные.

module.exports = function registerLxUchastnikTests(QUnit) {
    QUnit.module('lx: участник');

    QUnit.test('Одушевлённое мужское: винительный = родительный', function (assert) {
        assert.equal(chislitlx(1, 'участник', 'v'), '1 участника');
        assert.equal(chislitlx(5, 'участник', 'v'), '5 участников');
        assert.equal(chislitlx(21, 'участник', 'v'), '21 участника');
        assert.equal(chislitlx(101, 'участник', 'v'), '101 участника');
        assert.equal(chislitlx(1.5, 'участник', 'v'), '1,5 участника');
    });

    QUnit.test('Именительный падеж', function (assert) {
        assert.equal(chislitlx(1, 'участник'), '1 участник');
        assert.equal(chislitlx(2, 'участник'), '2 участника');
        assert.equal(chislitlx(5, 'участник'), '5 участников');
        assert.equal(chislitlx(101, 'участник'), '101 участник');
    });

    QUnit.test('Формы слова и признаки', function (assert) {
        var u = sklonlxkand('участник');
        assert.equal(u.ve, 'участника', 'винительный ед. = родительный (одушевлённое)');
        assert.equal(u.vm, 'участников', 'винительный мн. = родительный');
        assert.equal(u.rm, 'участников');
        assert.equal(u.rod, 0, 'мужской род');
        assert.equal(u.odu, 1, 'одушевлённое');
    });
};
