'use strict';
// Тест: в словаре lx (lib/lx.js, lxnar.js, lxsoch.js, lxskl.js, lxchisl.js — один объект) у каждого слова одна статья.
// Повторная статья молча перезаписывает первую: так было при слиянии #3577 с devel, где «синий»,
// «голубой» и «льняной» уже влил #3883, — со вторыми статьями менялись ve, vm и odu (ревью 01.12.2026).
// Файлы словаря грузятся в изолированный контекст (vm), lx — Proxy, который запоминает повторные ключи;
// бандл не нужен.

const fs = require('fs');
const path = require('path');
const vm = require('vm');

// Все файлы словаря в порядке бандла (lib/load-chas-lib.js). lxskl.js — словарь окончаний lxskl[…];
// статья lx[…] в нём была одна («йка», до #3973), но файл в списке: новая такая статья тоже проверится
const FILES = ['lib/lx.js', 'lib/lxnar.js', 'lib/lxsoch.js', 'lib/lxskl.js', 'lib/lxchisl.js'];

module.exports = function (QUnit) {
	QUnit.module('lx: одна статья на слово (lib/lx*.js)');

	QUnit.test('Ни один ключ lx не задан дважды', function (assert) {
		const repeated = [];
		const lx = new Proxy({}, {
			set(target, key, value) {
				if (Object.prototype.hasOwnProperty.call(target, key)) repeated.push(key);
				target[key] = value;
				return true;
			},
		});
		const context = vm.createContext({ lx, window: {} });
		for (const file of FILES) {
			vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', file), 'utf8'), context, { filename: file });
		}
		assert.deepEqual(repeated, [], 'повторные статьи' + (repeated.length ? ': ' + repeated.join(', ') : ''));
		assert.ok(Object.keys(context.lx).length > 100, 'словарь загружен: ' + Object.keys(context.lx).length + ' статей');
	});
};
