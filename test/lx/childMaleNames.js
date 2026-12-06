'use strict';
// Тест: короткие мужские имена на согласный (om.childMaleNames) в словаре lx (lib/lx.js).
// Без статьи sklonlxkand клонирует неодушевлённый шаблон: «пригласил Влад»
// вместо «пригласил Влада» (ревью #4017, zdn/matege2024b/21/4881282.js).
// Раннер уже загрузил бандл (build/lib/chas-lib.js): sklonlxkand — глобальная.

module.exports = function registerLxChildMaleNamesTests(QUnit) {
	QUnit.module('lx: короткие мужские имена (lib/lx.js)');

	var names = [
		['Вадик', 'Вадика', 'Вадики', 'Вадиков'],
		['Влад', 'Влада', 'Влады', 'Владов'],
		['Данил', 'Данила', 'Данилы', 'Данилов'],
		['Стас', 'Стаса', 'Стасы', 'Стасов'],
		['Шурик', 'Шурика', 'Шурики', 'Шуриков'],
		['Ярик', 'Ярика', 'Ярики', 'Яриков']
	];

	QUnit.test('Короткие имена: винительный одушевлённого, rod=0, odu=1', function (assert) {
		names.forEach(function (p) {
			var w = sklonlxkand(p[0]);
			assert.equal(w.ve, p[1], p[0] + ' → ' + p[1] + ' (винительный)');
			assert.equal(w.re, p[1], p[0] + ': родительный = винительный');
			assert.equal(w.rod, 0, p[0] + ': род мужской');
			assert.equal(w.odu, 1, p[0] + ': одушевлённое');
		});
	});

	QUnit.test('Короткие имена: им. мн., род. мн., вин. мн. = род. мн., sbs=1', function (assert) {
		names.forEach(function (p) {
			var w = sklonlxkand(p[0]);
			assert.equal(w.im, p[2], p[0] + ': именительный мн.');
			assert.equal(w.rm, p[3], p[0] + ': родительный мн.');
			assert.equal(w.vm, w.rm, p[0] + ': винительный мн. = родительный мн.');
			assert.equal(w.sbs, 1, p[0] + ': sbs=1');
		});
	});
};
