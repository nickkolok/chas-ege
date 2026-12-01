'use strict';
// Тест: базовые расширения бандла — Array.prototype.iz и функция sl (lib/func.js)
// доступны в окружении раннера.

module.exports = function (QUnit) {
    QUnit.module('Bundle: базовые расширения (iz, sl)');

    QUnit.test('Базовые расширения (iz, sl)', function (assert) {
        assert.ok(typeof [1, 2, 3].iz === 'function', "Метод iz() доступен");
        assert.ok(typeof sl === 'function', "Функция sl() доступна");
    });
};
