'use strict';
// Тест: om.primaryLineWidth (толщина основных линий чертежа) из lib/osnmas.js.
// lib/osnmas.js не входит в chas-lib.js, который загрузил раннер; грузим его в изолированный
// контекст, чтобы не трогать global.om. Из расширений библиотеки файлу нужен только Array.prototype.iz.

const fs = require('fs');
const path = require('path');
const vm = require('vm');

module.exports = function registerPrimaryLineWidthTests(QUnit) {
    QUnit.module('osnmas: primaryLineWidth (lib/osnmas.js)');

    QUnit.test('om.primaryLineWidth — положительное конечное число (толщина основных линий по умолчанию)', function (assert) {
        var sandbox = { window: {} };
        vm.createContext(sandbox);
        vm.runInContext('Array.prototype.iz = function () { return this[Math.floor(Math.random() * this.length)]; };', sandbox);
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'lib', 'osnmas.js'), 'utf8'), sandbox);
        var w = sandbox.om.primaryLineWidth;
        assert.strictEqual(typeof w, 'number', 'om.primaryLineWidth — число');
        assert.ok(Number.isFinite(w) && w > 0, 'om.primaryLineWidth положительно и конечно');
        assert.strictEqual(w, 2, 'значение по умолчанию — 2 (как в шаблонах до выноса в библиотеку)');
    });
};
