'use strict';
// Тесты: словарь: студентка — рядом со словами для шаблонов про семью (test/lx/otets.js и др.).

module.exports = function (QUnit) {
    QUnit.module('lx: студентка (lib/lx.js)');

    QUnit.test('родительный единственного — как в шаблоне про семью', function (assert) {
        assert.equal(sklonlxkand('студентка').re, 'студентки', 'студентка → студентки');
    });
};
