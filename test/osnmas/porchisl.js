'use strict';
// Тест: om.porchisl (порядковые числительные) из lib/osnmas.js.
// lib/osnmas.js не входит в chas-lib.js, который загрузил раннер; грузим его в изолированный
// контекст, чтобы не трогать global.om. Из расширений библиотеки файлу нужен только Array.prototype.iz.

const fs = require('fs');
const path = require('path');
const vm = require('vm');

module.exports = function registerPorchislTests(QUnit) {
    QUnit.module('osnmas: porchisl (lib/osnmas.js)');

    QUnit.test('Все формы порядковых записаны кириллицей (без латинских гомоглифов)', function (assert) {
        var sandbox = { window: {} };
        vm.createContext(sandbox);
        vm.runInContext('Array.prototype.iz = function () { return this[Math.floor(Math.random() * this.length)]; };', sandbox);
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'lib', 'osnmas.js'), 'utf8'), sandbox);
        var porchisl = sandbox.om.porchisl;
        var bad = [];
        Object.keys(porchisl).forEach(function (n) {
            Object.keys(porchisl[n]).forEach(function (p) {
                porchisl[n][p].forEach(function (w) {
                    if (/[a-zA-Z]/.test(w)) {
                        bad.push(n + '.' + p + ': ' + w);
                    }
                });
            });
        });
        assert.deepEqual(bad, [], 'латинских букв в формах porchisl нет');
        assert.deepEqual(porchisl[10].i, ['десятый', 'десятая', 'десятое', 'десятые'], '«десятый» — с кириллической «с»');
    });
};
