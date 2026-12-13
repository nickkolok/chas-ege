'use strict';
// Тест: в исходниках lib/*.js нет слов, где кириллица соседствует с латиницей.
// Латинская буква, похожая на русскую (c, e, o, a, p, x…), внутри русского слова
// на вид незаметна, но ломает поиск и сравнение строк: так было с «деcятый»
// в lib/osnmas.js и «буcина» в lib/func_spec_inf.js.

const fs = require('fs');
const path = require('path');

module.exports = function registerNoMixedScriptsTests(QUnit) {
    QUnit.module('lib: смешение алфавитов');

    QUnit.test('в lib/*.js нет слов, где кириллица соседствует с латиницей', function (assert) {
        const libDir = path.join(__dirname, '..', '..', 'lib');
        const bad = [];
        fs.readdirSync(libDir).filter((f) => f.endsWith('.js')).sort().forEach((f) => {
            fs.readFileSync(path.join(libDir, f), 'utf8').split('\n').forEach((line, i) => {
                // Escape-последовательности в строках ('\n\rТренажёр') — не слова
                const text = line.replace(/\\[a-z]/g, ' ');
                const m = text.match(/[А-Яа-яЁё][A-Za-z]|[A-Za-z][А-Яа-яЁё]/);
                if (m) {
                    bad.push(f + ':' + (i + 1) + ' «' + m[0] + '»: ' + line.trim().slice(0, 80));
                }
            });
        });
        assert.deepEqual(bad, [], 'кириллица и латиница вплотную — опечатка-гомоглиф');
    });
};
