'use strict';
// Тест: om.randomPeople (lib/osnmas.js) — n случайных взрослых персонажей одного пола.
// lib/osnmas.js не входит в chas-lib.js, который загрузил раннер; грузим его в изолированный
// контекст, как test/osnmas/randomPerson.js. sl1 и sklonlxkand подменяются заглушками;
// .iz(n) в заглушке возвращает n неповторяющихся элементов. Само склонение тестируется в test/lx.

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const source = fs.readFileSync(path.join(__dirname, '..', '..', 'lib', 'osnmas.js'), 'utf8');

// sl1Body — тело sl1: детерминированная последовательность или настоящая случайность
function load(sl1Body) {
    const sandbox = { window: {}, __sl1Calls: 0, __sklonCalls: [], __izSl1: [] };
    vm.createContext(sandbox);
    vm.runInContext(
        // .iz(n): детерминированно первые n элементов; без n — первый элемент.
        // __izSl1 фиксирует, сколько раз sl1 уже вызван к моменту .iz (порядок случайности).
        'Array.prototype.iz = function (n) {' +
        '  __izSl1.push(__sl1Calls);' +
        '  if (n === undefined) { return this[0]; }' +
        '  return this.slice(0, n);' +
        '};' +
        'function sl1() { __sl1Calls++; ' + sl1Body + ' }' +
        'function sklonlxkand(w) { __sklonCalls.push(w); return { ie: w }; }',
        sandbox);
    vm.runInContext(source, sandbox, { filename: 'lib/osnmas.js' });
    return sandbox;
}

module.exports = function registerRandomPeopleTests(QUnit) {
    QUnit.module('osnmas: randomPeople (lib/osnmas.js)');

    QUnit.test('При загрузке случайность не тратится', function (assert) {
        const sandbox = load('return 0;');
        assert.strictEqual(vm.runInContext('__sl1Calls', sandbox), 0, 'sl1 при загрузке не вызывается');
        assert.strictEqual(vm.runInContext('__sklonCalls.length', sandbox), 0, 'sklonlxkand при загрузке не вызывается');
    });

    QUnit.test('Пол соответствует списку, n имён без повторений, каждое через sklonlxkand', function (assert) {
        const sandbox = load('return (__sl1Calls - 1) % 2;');
        const male = vm.runInContext('om.randomPeople(3)', sandbox);
        const female = vm.runInContext('om.randomPeople(3)', sandbox);
        assert.strictEqual(male.male, true, 'sl1() = 0 — мужчина');
        assert.strictEqual(female.male, false, 'sl1() = 1 — женщина');
        assert.strictEqual(male.names.length, 3, 'ровно n имён');
        assert.strictEqual(female.names.length, 3, 'ровно n имён');
        const maleIe = male.names.map(function (w) { return w.ie; });
        const femaleIe = female.names.map(function (w) { return w.ie; });
        assert.deepEqual(maleIe, sandbox.om.maleNames.slice(0, 3), 'мужские имена — из om.maleNames');
        assert.deepEqual(femaleIe, sandbox.om.femaleNames.slice(0, 3), 'женские имена — из om.femaleNames');
        assert.strictEqual(new Set(maleIe).size, 3, 'имена без повторений');
        const sklonCalls = JSON.parse(vm.runInContext('JSON.stringify(__sklonCalls)', sandbox));
        assert.deepEqual(sklonCalls, maleIe.concat(femaleIe), 'каждое имя — результат sklonlxkand');
    });

    QUnit.test('Порядок случайности: sl1() вызван раньше .iz(n)', function (assert) {
        const sandbox = load('return 0;');
        vm.runInContext('om.randomPeople(3)', sandbox);
        assert.strictEqual(vm.runInContext('__sl1Calls', sandbox), 1, 'ровно один sl1 на вызов');
        assert.deepEqual(JSON.parse(vm.runInContext('JSON.stringify(__izSl1)', sandbox)), [1],
            'к моменту .iz(n) пол уже выбран (sl1 раньше .iz)');
    });

    QUnit.test('При настоящей случайности оба пола, имена из своего списка и без повторений', function (assert) {
        const sandbox = load('return Math.round(Math.random());');
        // .iz(n) с настоящей случайностью и без повторов
        vm.runInContext(
            'Array.prototype.iz = function (n) {' +
            '  if (n === undefined) { return this[Math.floor(Math.random() * this.length)]; }' +
            '  var copy = this.slice(); var out = [];' +
            '  for (var i = 0; i < n; i++) { out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]); }' +
            '  return out;' +
            '};', sandbox);
        const seen = { male: 0, female: 0 };
        const wrong = [];
        const dup = [];
        for (let i = 0; i < 200; i++) {
            const people = vm.runInContext('om.randomPeople(3)', sandbox);
            const list = people.male ? sandbox.om.maleNames : sandbox.om.femaleNames;
            const ie = people.names.map(function (w) { return w.ie; });
            ie.forEach(function (name) { if (list.indexOf(name) === -1) wrong.push(name); });
            if (new Set(ie).size !== ie.length) dup.push(ie);
            seen[people.male ? 'male' : 'female']++;
        }
        assert.deepEqual(wrong, [], 'имя всегда из списка своего пола');
        assert.deepEqual(dup, [], 'имена без повторений');
        assert.ok(seen.male > 0 && seen.female > 0, 'встречаются оба пола: ' + JSON.stringify(seen));
    });
};
