'use strict';
// Тест: в словарях lx (lib/lx.js, lxnar.js, lxsoch.js, lxskl.js, lxchisl.js — один объект) и lxskl
// (окончания, lib/lxskl.js) у каждого ключа одна статья.
// Повторная статья молча перезаписывает первую: так было при слиянии #3577 с devel, где «синий»,
// «голубой» и «льняной» уже влил #3883, — со вторыми статьями менялись ve, vm и odu (ревью 01.12.2026).
// Файлы словаря грузятся в изолированный контекст (vm), lx и lxskl — Proxy, которые запоминают
// повторные ключи; бандл не нужен.

const fs = require('fs');
const path = require('path');
const vm = require('vm');

// Все файлы словаря в порядке бандла (lib/load-chas-lib.js). lxskl.js — словарь окончаний lxskl[…];
// статья lx[…] в нём была одна («йка», до #3973), но файл в списке: новая такая статья тоже проверится
const FILES = ['lib/lx.js', 'lib/lxnar.js', 'lib/lxsoch.js', 'lib/lxskl.js', 'lib/lxchisl.js'];

// Словарь, который запоминает повторно заданные ключи
function trackingDictionary(target, repeated) {
	return new Proxy(target, {
		set(dictionary, key, value) {
			if (Object.prototype.hasOwnProperty.call(dictionary, key)) repeated.push(key);
			dictionary[key] = value;
			return true;
		},
	});
}

// Загружает FILES и возвращает словари и повторные ключи каждого
function loadDictionaries() {
	const repeated = { lx: [], lxskl: [] };
	const sandbox = { window: {}, lx: trackingDictionary({}, repeated.lx) };
	// lxskl.js сам объявляет словарь (var lxskl=[]): присваивание перехватывается, и словарь
	// подменяется отслеживающим
	let lxskl;
	Object.defineProperty(sandbox, 'lxskl', {
		get: () => lxskl,
		set: (value) => { lxskl = trackingDictionary(value, repeated.lxskl); },
		enumerable: true,
	});
	const context = vm.createContext(sandbox);
	for (const file of FILES) {
		vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', file), 'utf8'), context, { filename: file });
	}
	return { lx: context.lx, lxskl: context.lxskl, repeated };
}

module.exports = function (QUnit) {
	QUnit.module('lx: одна статья на слово (lib/lx*.js)');

	const loaded = loadDictionaries();

	QUnit.test('Ни один ключ lx не задан дважды', function (assert) {
		const repeated = loaded.repeated.lx;
		assert.deepEqual(repeated, [], 'повторные статьи' + (repeated.length ? ': ' + repeated.join(', ') : ''));
		assert.ok(Object.keys(loaded.lx).length > 100, 'словарь загружен: ' + Object.keys(loaded.lx).length + ' статей');
	});

	QUnit.test('Ни один ключ lxskl не задан дважды', function (assert) {
		const repeated = loaded.repeated.lxskl;
		assert.deepEqual(repeated, [], 'повторные окончания' + (repeated.length ? ': ' + repeated.join(', ') : ''));
		assert.ok(Object.keys(loaded.lxskl || {}).length > 10, 'словарь окончаний загружен: ' + Object.keys(loaded.lxskl || {}).length + ' статей');
	});
};
