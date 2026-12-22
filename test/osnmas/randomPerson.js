'use strict';
// Тест: om.randomPerson (lib/osnmas.js) — случайный взрослый персонаж: имя (Word) и пол.
// lib/osnmas.js не входит в chas-lib.js, который загрузил раннер; грузим его в изолированный
// контекст, как test/osnmas/porchisl.js. sl1 и sklonlxkand подменяются заглушками:
// проверяется выбор имени и пола, само склонение тестируется отдельно (test/lx).

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const source = fs.readFileSync(path.join(__dirname, '..', '..', 'lib', 'osnmas.js'), 'utf8');

// sl1Body — тело sl1: детерминированная последовательность или настоящая случайность
function load(sl1Body) {
    const sandbox = { window: {}, __sl1Calls: 0, __sklonCalls: [] };
    vm.createContext(sandbox);
    vm.runInContext(
        'Array.prototype.iz = function () { return this[Math.floor(Math.random() * this.length)]; };' +
        'function sl1() { __sl1Calls++; ' + sl1Body + ' }' +
        'function sklonlxkand(w) { __sklonCalls.push(w); return { ie: w }; }',
        sandbox);
    vm.runInContext(source, sandbox, { filename: 'lib/osnmas.js' });
    return sandbox;
}

module.exports = function registerRandomPersonTests(QUnit) {
    QUnit.module('osnmas: randomPerson (lib/osnmas.js)');

    QUnit.test('При загрузке случайность не тратится', function (assert) {
        const sandbox = load('return 0;');
        assert.strictEqual(vm.runInContext('__sl1Calls', sandbox), 0, 'sl1 при загрузке не вызывается');
        assert.strictEqual(vm.runInContext('__sklonCalls.length', sandbox), 0, 'sklonlxkand при загрузке не вызывается');
    });

    QUnit.test('Пол соответствует списку имён, имя пропущено через sklonlxkand', function (assert) {
        const sandbox = load('return (__sl1Calls - 1) % 2;');
        const male = vm.runInContext('om.randomPerson()', sandbox);
        const female = vm.runInContext('om.randomPerson()', sandbox);
        assert.strictEqual(male.male, true, 'sl1() = 0 — мужчина');
        assert.strictEqual(female.male, false, 'sl1() = 1 — женщина');
        assert.ok(sandbox.om.maleNames.indexOf(male.name.ie) !== -1, 'мужское имя — из om.maleNames');
        assert.ok(sandbox.om.femaleNames.indexOf(female.name.ie) !== -1, 'женское имя — из om.femaleNames');
        const sklonCalls = JSON.parse(vm.runInContext('JSON.stringify(__sklonCalls)', sandbox));
        assert.deepEqual(sklonCalls, [male.name.ie, female.name.ie], 'имя — результат sklonlxkand');
    });

    QUnit.test('При настоящей случайности встречаются оба пола, имя всегда из своего списка', function (assert) {
        const sandbox = load('return Math.round(Math.random());');
        const seen = { male: 0, female: 0 };
        const wrong = [];
        for (let i = 0; i < 300; i++) {
            const person = vm.runInContext('om.randomPerson()', sandbox);
            const list = person.male ? sandbox.om.maleNames : sandbox.om.femaleNames;
            if (list.indexOf(person.name.ie) === -1) wrong.push(person.name.ie);
            seen[person.male ? 'male' : 'female']++;
        }
        assert.deepEqual(wrong, [], 'имя всегда из списка своего пола');
        assert.ok(seen.male > 0 && seen.female > 0, 'встречаются оба пола: ' + JSON.stringify(seen));
    });
};
