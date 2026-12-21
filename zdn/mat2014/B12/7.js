(function() {
	'use strict';
	retryWhileError(function() {

		const key = '7';
		const numberTypes = ['default', 'integer'];
		const comparisons = ['equal', 'lessOrEqual', 'moreOrEqual'];
		const temperatureUnits = ['kelvin', 'degreesKelvin'];
		const roundNumbers = getSelectedPreferenceFromList(key, numberTypes);
		const comparison = getSelectedPreferenceFromList(key, comparisons);
		const unit = ['в кельвинах', 'в градусах Кельвина'][getSelectedPreferenceFromList(key, temperatureUnits)];

		let T = sl(2, 9);
		let S = (T.pow(4)).sluchDel();
		genAssert(S != 1);
		
		let P = (5.7 * T.pow(4)) / S;
		genAssert(P!=5.7);

		let Spow = sl(10, 30);
		let Tpow = sl(3, 4);
		let Ppow = Tpow * 4 + Spow - 8;

		if (roundNumbers) {
			while (P >= 100) {
				Ppow++;
				P /= 10;
			}
		} else {
			while (P > 10) {
				Ppow++;
				P /= 10;
			}
		}

		genAssertZ1000(P);

		if (roundNumbers)
			genAssertAlmostInteger(P * 10, 'P должно иметь не более 1 знака после запятой');

		let ans = T * (10).pow(Tpow);

		const [powerCondition, temperature] = [
			['равна', 'температуру'],
			['не более', 'наибольшую возможную температуру'],
			['не менее', 'наименьшую возможную температуру'],
		][comparison];

		NAtask.setTask({
			text: 'Для определения эффективной температуры звёзд используют закон Стефана–Больцмана, согласно которому мощность' +
				' излучения нагретого тела P, измеряемая в ваттах, прямо пропорциональна площади его поверхности и четвёртой степени' +
				' температуры:  $P = \\sigma ST^4$, где $\\sigma  = 5{,}7 \\cdot 10^{-8}$ — постоянная, площадь $S$ измеряется в ' +
				'квадратных метрах, а температура $T$ — ' + unit + '. Известно, что некоторая звезда имеет площадь' +
				' $S = ' + (1).frac(S) + '\\cdot 10^{' + Spow + '} \\mbox{м}{}^2$, а излучаемая ею мощность $P$ ' + powerCondition + ' $' +
				P.ts() + '\\cdot 10^{' + Ppow + '}$ Вт. Определите ' + temperature + ' этой звезды.' +
				' Приведите ответ ' + unit + '.',
			answers: ans,
			authors: ['SugarHedgehog'],
			preference: [numberTypes, comparisons, temperatureUnits],
		});
		NAtask.modifiers.allDecimalsToStandard(true);
	}, 2000);
})();
