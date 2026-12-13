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

    QUnit.test('Беглая гласная в математической и общей лексике (lxkratk)', function (assert) {
        var forms = {
            'параллелен':      ['параллельна',     'параллельно',     'параллельны'],
            'перпендикулярен': ['перпендикулярна', 'перпендикулярно', 'перпендикулярны'],
            'подобен':         ['подобна',         'подобно',         'подобны'],
            'кратен':          ['кратна',          'кратно',          'кратны'],
            'симметричен':     ['симметрична',     'симметрично',     'симметричны'],
            'пропорционален':  ['пропорциональна', 'пропорционально', 'пропорциональны'],
            'известен':        ['известна',        'известно',        'известны'],
            'верен':           ['верна',           'верно',           'верны'],
            'нужен':           ['нужна',           'нужно',           'нужны'],
            'возможен':        ['возможна',        'возможно',        'возможны'],
            'согласен':        ['согласна',        'согласно',        'согласны'],
            'способен':        ['способна',        'способно',        'способны'],
            'виден':           ['видна',           'видно',           'видны'],
        };
        Object.keys(forms).forEach(function (m) {
            assert.deepEqual([0, 1, 2, 3].map(function (rod) { return selectParticipleGender(m, rod); }),
                [m].concat(forms[m]), m);
        });
        assert.equal(selectParticipleGender('параллелен', 'прямая'), 'параллельна', 'род по слову из словаря');
    });

    QUnit.test('Полная форма слов с беглой гласной (lxkratkPoln): мужской род — не «равн»', function (assert) {
        assert.deepEqual([0, 1, 2, 3].map(function (rod) { return selectParticipleGender('равный', rod); }),
            ['равен', 'равна', 'равно', 'равны'], 'равный');
        assert.equal(selectParticipleGender('должный', 0), 'должен');
        assert.equal(selectParticipleGender('параллельный', 0), 'параллелен', 'ь перед н: параллельный — параллелен');
        assert.equal(selectParticipleGender('пропорциональный', 3), 'пропорциональны');
        assert.equal(selectParticipleGender('видный', 1), 'видна');
        // Полная форма каждого слова таблицы даёт краткую мужского рода
        var full = {
            'равный': 'равен', 'должный': 'должен', 'параллельный': 'параллелен',
            'перпендикулярный': 'перпендикулярен', 'подобный': 'подобен', 'кратный': 'кратен',
            'симметричный': 'симметричен', 'пропорциональный': 'пропорционален', 'известный': 'известен',
            'верный': 'верен', 'нужный': 'нужен', 'возможный': 'возможен', 'согласный': 'согласен',
            'способный': 'способен', 'видный': 'виден',
        };
        Object.keys(full).forEach(function (f) {
            assert.equal(selectParticipleGender(f, 0), full[f], f);
        });
    });

    QUnit.test('Несловарное слово с именем свойства Object.prototype — обычным правилом', function (assert) {
        assert.notEqual(selectParticipleGender('constructor', 1), undefined);
    });

    QUnit.test('Род из объекта и числа строкой', function (assert) {
        assert.equal(selectParticipleGender('равен', { rod: 1 }), 'равна');
        assert.equal(selectParticipleGender('равен', '1'), 'равна', 'род строкой');
        assert.equal(selectParticipleGender('равен', '0'), 'равен', 'род нулём строкой');
    });
};
