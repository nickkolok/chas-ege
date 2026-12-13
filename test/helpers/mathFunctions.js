'use strict';

/**
 * Общее для тестов lib/math_functions.js (test/math_functions/*.js).
 *
 * Большинство функций проверяется по исходнику: lib/math_functions.js
 * читается с диска и выполняется внутри отдельной функции, так что тесты
 * видят текущий текст файла и без пересборки. Функции, которым нужна
 * остальная сборка (createSpline, paintSpline, блок экспорта), проверяются
 * в составе build/lib/chas-lib.js — для них перед тестами нужен grunt.
 */

const fs = require('fs');
const path = require('path');

function loadMathFunctions(names) {
    const source = fs.readFileSync(path.join(__dirname, '..', '..', 'lib', 'math_functions.js'), 'utf8');
    return new Function(source + '\nreturn {' + names.join(', ') + '};')();
}

// Эталон: корень методом деления пополам
function bisection(func, a, b) {
    let fa = func(a);
    for (let i = 0; i < 200; i++) {
        const m = (a + b) / 2;
        const fm = func(m);
        if (fm === 0) {
            return m;
        }
        if (fa * fm < 0) {
            b = m;
        } else {
            a = m;
            fa = fm;
        }
    }
    return (a + b) / 2;
}

// console.error на время вызова заглушается и подсчитывается
function countConsoleErrors(callback) {
    const original = console.error;
    let count = 0;
    console.error = function () {
        count++;
    };
    try {
        callback();
    } finally {
        console.error = original;
    }
    return count;
}

// Часть тестов случайна (createSpline, getRandomSubSegment, addRoots). Чтобы
// они не падали от случая к случаю, Math.random на время каждого теста модуля
// «Math Functions…» заменяется генератором с зерном, составленным из названий
// модуля и теста. Поэтому имена модулей и тестов менять — значит менять данные.
// Обработчики ставятся один раз, сколько бы файлов ни вызвали функцию.
let seedHooksInstalled = false;
function seedRandomPerTest(QUnit) {
    if (seedHooksInstalled) {
        return;
    }
    seedHooksInstalled = true;
    const seedrandom = require('seedrandom');
    const originalRandom = Math.random;
    const isOwnModule = details => /^Math Functions/.test(details.module);
    QUnit.testStart(function (details) {
        if (isOwnModule(details)) {
            Math.random = seedrandom(details.module + ' / ' + details.name);
        }
    });
    QUnit.testDone(function (details) {
        if (isOwnModule(details)) {
            Math.random = originalRandom;
        }
    });
}

module.exports = { loadMathFunctions, bisection, countConsoleErrors, seedRandomPerTest };
