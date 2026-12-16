'use strict';
// Тест: доменные физические постоянные из lib/osnmas.js.
// osnmas.js входит в chas-uijs.js (lib/load.js), а раннер грузит только chas-lib.js,
// поэтому файл читается с диска и выполняется с подставным window — по образцу
// test/node-unit-tests-math-functions.js. Array.prototype.iz, нужный osnmas.js
// при загрузке, к этому моменту уже есть из chas-lib.js.

const fs = require('fs');
const path = require('path');

function loadOsnmas() {
    const source = fs.readFileSync(path.join(__dirname, '..', '..', 'lib', 'osnmas.js'), 'utf8');
    const win = {};
    new Function('window', source)(win);
    return win;
}

module.exports = function registerPhysicalConstantsTests(QUnit) {
    QUnit.module('osnmas: physicalConstants (lib/osnmas.js)');

    QUnit.test('physicalConstants доступны шаблону как глобальная', function(assert) {
        const constants = loadOsnmas().physicalConstants;
        assert.strictEqual(typeof constants, 'object', 'window.physicalConstants — объект');
        assert.notStrictEqual(constants, null, 'не null');
    });

    QUnit.test('g — ускорение свободного падения, принятое в задачах: 10 м/с²', function(assert) {
        assert.strictEqual(loadOsnmas().physicalConstants.g, 10, 'g = 10');
    });

    QUnit.test('все постоянные — конечные положительные числа', function(assert) {
        const constants = loadOsnmas().physicalConstants;
        const keys = Object.keys(constants);
        assert.ok(keys.length > 0, 'есть хотя бы одна постоянная');
        keys.forEach(function(key) {
            const value = constants[key];
            assert.strictEqual(typeof value, 'number', key + ' — число');
            assert.ok(isFinite(value) && value > 0, key + ' конечно и положительно');
        });
    });
};
