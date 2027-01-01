'use strict';
// Тест: om.secondaryLineWidth (толщина второстепенных линий чертежа, например штрихов) из lib/osnmas.js.
// lib/osnmas.js не входит в chas-lib.js, который загрузил раннер; грузим его в изолированный
// контекст, чтобы не трогать global.om. Из расширений библиотеки файлу нужен только Array.prototype.iz.

const fs = require('fs');
const path = require('path');
const vm = require('vm');

module.exports = function registerSecondaryLineWidthTests(QUnit) {
    QUnit.module('osnmas: secondaryLineWidth (lib/osnmas.js)');

    QUnit.test('om.secondaryLineWidth — положительное конечное число (толщина второстепенных линий по умолчанию)', function (assert) {
        var sandbox = { window: {} };
        vm.createContext(sandbox);
        vm.runInContext('Array.prototype.iz = function () { return this[Math.floor(Math.random() * this.length)]; };', sandbox);
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'lib', 'osnmas.js'), 'utf8'), sandbox);
        var w = sandbox.om.secondaryLineWidth;
        assert.strictEqual(typeof w, 'number', 'om.secondaryLineWidth — число');
        assert.ok(Number.isFinite(w) && w > 0, 'om.secondaryLineWidth положительно и конечно');
        assert.strictEqual(w, 1, 'значение по умолчанию — 1 (как в шаблонах до выноса в библиотеку)');
    });
};
