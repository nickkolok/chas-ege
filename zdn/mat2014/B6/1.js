(function() {
	retryWhileError(function() {
		'use strict';
		NAinfo.requireApiVersion(0, 0);
		let key = window.nomer === 283467 ? '283467' : '1';

		const tosses = ['two_tosses', 'three_tosses', 'four_tosses'];
		const comparisons = ['equal', 'more', 'less', 'moreOrEqual', 'lessOrEqual'];
		const sides = ['heads', 'tails'];
		const totalTosses = getSelectedPreferenceFromList(key, tosses) + 2;
		const counts = ['zero', 'one', 'two', 'three', 'four'].slice(0, totalTosses + 1);
		const successfulTosses = getSelectedPreferenceFromList(key, counts);
		const selected = (nabor.preferences && nabor.preferences[key]) || [];
		const extreme = successfulTosses === 0 || successfulTosses === totalTosses;
		const hasComparison = comparisons.some(pref => selected.includes(pref));
		const comparisonType = extreme && !hasComparison ? 0 : getSelectedPreferenceFromList(key, comparisons);
		const side = window.moneta[getSelectedPreferenceFromList(key, sides)];

		// Варианты формулировки количества выпадений
		const resultOptions = [
			['ни разу', 'один раз', 'два раза', 'три раза', 'четыре раза'],
			['ни одного раза', 'одного раза', 'двух раз', 'трёх раз', 'четырёх раз']
		];

		// Формирование описания количества успешных исходов
		let outcomeDescription = resultOptions[(comparisonType > 0) ? 1 : 0][successfulTosses];

		// Вычисление вероятности
		let probability = 0;
		switch (comparisonType) {
			case 0: // ровно
				probability = math.combinations(totalTosses, successfulTosses) * (0.5).pow(totalTosses);
				outcomeDescription = 'ровно '.esli(successfulTosses != 0) + outcomeDescription;
				break;
			case 1: // больше
				for (let count = successfulTosses + 1; count <= totalTosses; count++) {
					probability += math.combinations(totalTosses, count) * (0.5).pow(totalTosses);
				}
				outcomeDescription = 'более ' + outcomeDescription;
				break;
			case 2: // меньше
				for (let count = 0; count <= successfulTosses - 1; count++) {
					probability += math.combinations(totalTosses, count) * (0.5).pow(totalTosses);
				}
				outcomeDescription = 'менее ' + outcomeDescription;
				break;
			case 3: // не менее
				for (let count = successfulTosses; count <= totalTosses; count++) {
					probability += math.combinations(totalTosses, count) * (0.5).pow(totalTosses);
				}
				outcomeDescription = 'не менее ' + outcomeDescription;
				break;
			case 4: // не более
				for (let count = 0; count <= successfulTosses; count++) {
					probability += math.combinations(totalTosses, count) * (0.5).pow(totalTosses);
				}
				outcomeDescription = 'не более ' + outcomeDescription;
				break;
		}

		genAssert(successfulTosses > 0 || comparisonType === 0, 'Для сравнения нужен положительный порог');
		genAssert(probability.mzhd(0, 1), 'Вероятность не в диапазоне (0, 1)');

		NAtask.setTask({
			text: (`В случайном эксперименте симметричную монету бросают ${chislitlx(totalTosses, `раз`, `$`)}. ` +
				`Какова вероятность того, что ${side} выпадет ${outcomeDescription}?`).replace(/выпадет ни разу/, 'ни разу не выпадет'),
			answers: probability,
			authors: ['Авдеев Николай', 'Суматохина Александра'],
			preference: [tosses, comparisons, sides, counts],
		});
	}, 1000);
})();

// https://ege.sdamgia.ru/problem?id=283467
// C2F594
// 8B11EA
// 3C5EE2
// 7492F0
// 6EF6E1
// F07186
// 99ADE8

