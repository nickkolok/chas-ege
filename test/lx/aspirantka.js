'use strict';
// Тесты: словарь: аспирантка — рядом со словами для шаблонов про семью (test/lx/otets.js и др.).

module.exports = function (QUnit) {
    QUnit.module('lx: аспирантка (lib/lx.js)');

    QUnit.test('родительный единственного — как в шаблоне про семью', function (assert) {
        assert.equal(sklonlxkand('аспирантка').re, 'аспирантки', 'аспирантка → аспирантки');
    });
};
