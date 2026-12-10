'use strict';
// Тесты: словарь: бабушка. Слово добавлено для шаблонов про семью
// (zdn/matege2024p/10/99568.js, PR #1304): до этого sklonlxkand клонировал суффиксный шаблон
// и давал «отеца», «дочи» и неверную одушевлённость.

module.exports = function (QUnit) {
    QUnit.module('lx: бабушка (lib/lx.js)');

    QUnit.test('родительный единственного — как в шаблоне про семью', function (assert) {
        assert.equal(sklonlxkand('бабушка').re, 'бабушки', 'бабушка → бабушки');
    });

    QUnit.test('одушевлённость и род', function (assert) {
        assert.equal(sklonlxkand('бабушка').odu, 1, 'бабушка: одушевлённое');
        assert.equal(sklonlxkand('бабушка').rod, 1, 'бабушка: женский');
    });
};
