'use strict';
// Тест: selectParticipleGender (lib/func.js) — краткая форма нужного рода; беглая гласная — из словаря lxkratk.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): selectParticipleGender — глобальная.

module.exports = function registerSelectParticipleGenderTests(QUnit) {
    QUnit.module('func: selectParticipleGender (lib/func.js)');

    QUnit.test('Обычные краткие формы на согласную', function (assert) {
        assert.equal(selectParticipleGender('готов', 0), 'готов');
        assert.equal(selectParticipleGender('готов', 1), 'готова');
        assert.equal(selectParticipleGender('готов', 2), 'готово');
        assert.equal(selectParticipleGender('готов', 3), 'готовы');
    });

    QUnit.test('Полные причастия на -нный', function (assert) {
        assert.equal(selectParticipleGender('зарегистрированный', 0), 'зарегистрирован');
        assert.equal(selectParticipleGender('зарегистрированный', 1), 'зарегистрирована');
        assert.equal(selectParticipleGender('зарегистрированный', 2), 'зарегистрировано');
        assert.equal(selectParticipleGender('зарегистрированный', 3), 'зарегистрированы');
    });

    QUnit.test('Неправильные краткие формы: беглая гласная (lxkratk)', function (assert) {
        assert.equal(selectParticipleGender('равен', 0), 'равен');
        assert.equal(selectParticipleGender('равен', 1), 'равна', 'не равена');
        assert.equal(selectParticipleGender('равен', 2), 'равно', 'не равено');
        assert.equal(selectParticipleGender('равен', 3), 'равны', 'не равены');
        assert.equal(selectParticipleGender('должен', 1), 'должна', 'не должена');
        assert.equal(selectParticipleGender('должен', 2), 'должно');
        assert.equal(selectParticipleGender('должен', 3), 'должны');
    });

    QUnit.test('Род из объекта и числа строкой', function (assert) {
        assert.equal(selectParticipleGender('равен', { rod: 1 }), 'равна');
        assert.equal(selectParticipleGender('равен', '1'), 'равна', 'род строкой');
        assert.equal(selectParticipleGender('равен', '0'), 'равен', 'род нулём строкой');
    });
};
