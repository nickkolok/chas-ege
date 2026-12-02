'use strict';
// Тест: в lib/osnmas.js нет случайности при загрузке. Выбор вида ['Саша', 'Шурик'].iz() в литерале
// om.* срабатывает при загрузке бандла, до Math.seedrandom, и задачи с одним зерном расходятся
// между процессами (matege2024b/8/506771, matoge2024/10/14271994: «Данила» в одном прогоне,
// «Даниил» в другом). Вариант имени выбирается при обращении — в геттере.
// lib/osnmas.js не входит в chas-lib.js, который загрузил раннер; грузим его в изолированный
// контекст, как test/osnmas/porchisl.js. Из расширений библиотеки файлу нужен только Array.prototype.iz.

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const seedrandom = require('seedrandom');

const source = fs.readFileSync(path.join(__dirname, '..', '..', 'lib', 'osnmas.js'), 'utf8');

// osnmas.js, загруженный при Math.random с зерном loadSeed: сандбокс с om
function load(loadSeed) {
    const sandbox = { window: {}, __random: seedrandom(loadSeed) };
    vm.createContext(sandbox);
    vm.runInContext('Math.random = __random;' +
        'Array.prototype.iz = function () { return this[Math.floor(Math.random() * this.length)]; };', sandbox);
    vm.runInContext(source, sandbox, { filename: 'lib/osnmas.js' });
    return sandbox;
}

// om.key (или весь om) так, как его увидит шаблон под зерном readSeed
function read(sandbox, readSeed, key) {
    sandbox.__random = seedrandom(readSeed);
    return vm.runInContext('Math.random = __random; JSON.stringify(' + (key ? 'om.' + key : 'om') + ')', sandbox);
}

module.exports = function registerOsnmasLoadTimeRandomTests(QUnit) {
    QUnit.module('osnmas: случайность при загрузке; om.childMaleNames, om.childFemaleNames (lib/osnmas.js)');

    QUnit.test('om.* не зависит от случайности при загрузке: при одном зерне — то же самое', function (assert) {
        const a = load('загрузка 1');
        const b = load('загрузка 2');
        const differ = Object.keys(a.om).filter(function (key) { return read(a, 'задача', key) !== read(b, 'задача', key); });
        assert.deepEqual(differ, [], 'om.* одинаковы при разной случайности загрузки и одном зерне задачи' +
            (differ.length ? ' — различаются: ' + differ.map(function (k) { return 'om.' + k; }).join(', ') : ''));
    });

    QUnit.test('Вариант детского имени выбирается при обращении, по одному на имя', function (assert) {
        const variants = {
            childMaleNames: [['Данил', 'Даниил', 'Данила', 'Даня'], ['Саша', 'Шурик']],
            childFemaleNames: [['Аля', 'Ася', 'Саша', 'Шура'], ['Галя', 'Гала', 'Гуля'], ['Геля', 'Гела'], ['Марго', 'Рита'], ['Соня', 'Софа']],
        };
        const sandbox = load('загрузка');
        Object.keys(variants).forEach(function (key) {
            const seen = new Set();
            const wrong = [];
            for (let s = 0; s < 50; s++) {
                const text = read(sandbox, String(s), key);
                seen.add(text);
                const list = JSON.parse(text);
                variants[key].forEach(function (group) {
                    const found = list.filter(function (n) { return group.indexOf(n) !== -1; });
                    if (found.length !== 1) wrong.push('зерно ' + s + ': ' + (found.join(', ') || 'нет ни одного из ' + group.join('/')));
                });
            }
            assert.ok(seen.size > 1, key + ': на 50 зёрнах — ' + seen.size + ' разных списков');
            assert.deepEqual(wrong, [], key + ': ровно один вариант каждого имени' + (wrong.length ? ' — нет: ' + wrong.slice(0, 3).join('; ') : ''));
        });
    });
};
