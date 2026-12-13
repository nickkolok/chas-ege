(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		// Плотности веществ, кг/м³ (справочные данные ОГЭ); ответ — целое число литров,
		// масса бензина — с одним знаком после запятой (V кратно 10)
		let densities = {'бензин': 710, 'керосин': 800, 'машинное масло': 900};

		// Ёмкость, л: бак трактора — десятки и сотни литров, канистра — до 40 л (DC23AC: 40 л).
		// Вещество согласовано с сосудом: в топливном баке — топливо (A93201: керосин; бензин),
		// в канистре — и топливо, и масло (DC23AC: машинное масло)
		let vessel = [
			{full: 'Топливный бак трактора', noun: 'бак', V: [50, 150], substances: ['бензин', 'керосин']},
			{full: 'Канистра', noun: 'канистра', V: [10, 40], substances: ['бензин', 'керосин', 'машинное масло']},
		].iz();
		let substance = vessel.substances.iz();
		let density = densities[substance] / 1000; // кг/л
		let substanceName = sklonlxkand(substance).re;
		let V = sl(vessel.V[0], vessel.V[1], 10); // объём в литрах
		let m = V * densities[substance] / 1000; // масса вещества в кг: целая или с одним знаком после запятой

		let vesselRe = sklonlxkand(vessel.noun).re;
		
		NAtask.setTask({
			text: vessel.full + ' вмещает ' + m.ts() + ' кг ' + substanceName + '. ' +
				'Чему равна ёмкость ' + vesselRe + '? Ответ запишите в литрах.',
			answers: V,
			analys: 'Для решения задачи используем формулу связи массы и объёма через плотность: ' +
				'$V = \\frac{m}{\\rho}$. ' +
				'Плотность ' + substanceName + ' составляет $\\rho = ' + densities[substance] + '$ кг/м$^3 = ' + density + '$ кг/л. ' +
				'Тогда объём ' + vesselRe + ': ' +
				'$$V = \\frac{' + m + '}{' + density + '} = ' + V + ' \\text{ л}.$$ ' +
				'Таким образом, ёмкость ' + vesselRe + ' составляет ' + chislitlx(V, 'литр', '$') + '.',
		});
		NAtask.modifiers.allDecimalsToStandard(true);
	}, 1000);
})();
// https://phys-oge.sdamgia.ru/problem?id=24872
//zer00player
// ФИПИ A93201 DC23AC
