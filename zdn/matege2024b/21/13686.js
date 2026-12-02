(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		// Колонки по кругу в порядке А, Г, Б, В; дуги между соседними:
		let arcGA = sl(36, 84); // Г–А
		let arcGB = sl(3, 9); // Г–Б
		let arcBV = sl(10, 30); // Б–В
		let arcVA = arcGA + arcGB - arcBV; // В–А
		genAssert(arcVA >= 2, 'четвёртая дуга должна быть не меньше двух километров');

		let distAB = arcGA + arcGB; // кратчайшая дуга А–Б (обе дуги равны)
		let distAV = arcVA;
		let distVG = arcGB + arcBV;
		genAssert(new Set([distAB, distAV, distVG, arcGA]).size === 4, 'данные расстояния должны различаться');

		NAtask.setTask({
			text: 'На кольцевой дороге расположено четыре бензоколонки: А, Б, В и Г. Расстояние между А и Б — $' +
				distAB + '$ км, между А и В — $' + distAV + '$ км, между В и Г — $' + distVG +
				'$ км, между Г и А — $' + arcGA +
				'$ км (все расстояния измеряются вдоль кольцевой дороги по кратчайшей дуге). ' +
				'Найдите расстояние (в километрах) между Б и В.',
			answers: arcBV,
		});
	}, 1000);
})();
// ФИПИ: 0384F6 C382FD 003576 84F878 0A4EBE 9A0DB6 11B914 B1185D C81957 3B425F 01B9A2 D4FE62 CBE75C
