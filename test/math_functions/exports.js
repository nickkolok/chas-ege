'use strict';
// Тесты: экспорт: функции lib/math_functions.js доступны глобально.
// Функции берутся из исходника lib/math_functions.js (test/helpers/mathFunctions.js).
// Имя модуля начинается с «Math Functions»: из него и имени теста складывается зерно Math.random.

const fs = require('fs');
const path = require('path');
const { seedRandomPerTest } = require('../helpers/mathFunctions.js');

module.exports = function (QUnit) {
    seedRandomPerTest(QUnit);
    QUnit.module('Math Functions: экспорт');

    QUnit.test('все функции файла доступны глобально после загрузки chas-lib.js', function (assert) {
        const source = fs.readFileSync(path.join(__dirname, '..', '..', 'lib', 'math_functions.js'), 'utf8');
        const names = [];
        source.replace(/^function ([A-Za-z0-9_]+)/gm, function (match, name) {
            names.push(name);
        });
        assert.ok(names.length >= 36, 'в файле найдено функций: ' + names.length);
        const missing = names.filter(name => typeof global[name] !== 'function');
        assert.deepEqual(missing, [], 'каждая объявленная функция экспортирована');
        const mismatched = names.filter(name => typeof global[name] === 'function' && global[name].name !== name);
        assert.deepEqual(mismatched, [], 'под каждым именем лежит одноимённая функция');
    });
};
