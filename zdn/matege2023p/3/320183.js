//РАБОТАЕТ
//32. Задание 4 № 320183
//Перед началом футбольного матча судья бросает монетку, чтобы определить,
//какая из команд начнёт игру с ${equipment}. Команда «Физик» играет три матча
//с разными командами. Найдите вероятность того, что в этих играх
//«Физик» выиграет жребий ровно два раза.

(function() {
	'use strict';
	NAinfo.requireApiVersion(0, 0);
	let key = "320183";

	const sport = ['футбольного', 'волейбольного', 'баскетбольного', 'хоккейного', 'теннисного', 'бейсбольного'].iz();
	const team_name = ['Физик', 'Химик', 'Сапфир', 'Труд', 'Геолог', 'Биолог', 'Квант', 'Изумруд', 'Рубин', 'Факел'].iz();
	const equipment = sport === 'хоккейного' ? 'шайбой' : 'мячом';
	let vopr = ['не '.esli(sl1()) + 'начнёт игру с ' + equipment, ['выиграет', 'проиграет'].iz() + ' жребий'].iz();

	const gameCounts = ['two_games', 'three_games', 'four_games', 'five_games'];
	const n = getSelectedPreferenceFromList(key, gameCounts) + 2;
	const games = ['два матча', 'три матча', 'четыре матча', 'пять матчей'][n - 2];

	const comparisons = ['equal', 'more', 'less', 'lessOrEqual', 'moreOrEqual'];
	const selected = (nabor.preferences && nabor.preferences[key]) || [];
	const events = ['allStarts', 'onlySecondStart', 'atMostOneStart'];
	const questionTypes = [...comparisons, ...events];
	let comparison = -1;
	let event;
	for (const pref of selected) {
		if (comparisons.includes(pref))
			comparison = comparisons.indexOf(pref);
		if (events.includes(pref))
			event = pref;
	}

	// Сохраняем порядок случайных выборов для воспроизведения старых вариантов по зерну.
	const thresholds = [sl(1, n), sl(1, n - 1), sl(1, n - 1), sl(1, n - 1), sl(1, n - 1)];
	let k = thresholds[comparison < 0 ? 0 : comparison];
	const defaultComparison = n === k ? 0 : sl(4);
	let equalMoreLess = comparison < 0 ? defaultComparison : comparison;

	if (event) {
		vopr = 'начнёт игру с ' + equipment;
		k = event === 'allStarts' ? n : 1;
		equalMoreLess = event === 'atMostOneStart' ? 3 : 0;
	}

	const kolvoOptions = [
		['один раз', 'два раза', 'три раза', 'четыре раза', 'пять раз'],
		['одного раза', 'двух раз', 'трёх раз', 'четырёх раз', 'пяти раз'],
	];

	let kolvo = kolvoOptions[(equalMoreLess > 0) ? 1 : 0][k - 1];

	let answers = 0;
	switch (equalMoreLess) {
	case 0:
		answers = math.combinations(n, k) * (0.5).pow(n);
		kolvo = 'ровно ' + kolvo;
		break;
	case 1:
		for (let i = k + 1; i <= n; i++) {
			answers += math.combinations(n, i) * (0.5).pow(n);
		}
		kolvo = 'более ' + kolvo;
		break;
	case 2:
		for (let i = 0; i <= k - 1; i++) {
			answers += math.combinations(n, i) * (0.5).pow(n);
		}
		kolvo = 'менее ' + kolvo;
		break;
	case 3:
		for (let i = 0; i <= k; i++) {
			answers += math.combinations(n, i) * (0.5).pow(n);
		}
		kolvo = 'не более ' + kolvo;
		break;
	case 4:
		for (let i = k; i <= n; i++) {
			answers += math.combinations(n, i) * (0.5).pow(n);
		}
		kolvo = 'не менее ' + kolvo;
		break;
	}

	if (event === 'onlySecondStart') {
		// Подходит одна последовательность исходов жеребьёвки из 2^n.
		kolvo = 'только во втором матче';
		answers = (0.5).pow(n);
	}

	NAtask.setTask({
		text: `Перед началом ${sport} матча судья бросает монетку, чтобы определить, какая из команд начнёт игру с ${equipment}. Команда «${team_name}» играет ${games} с разными командами. Найдите вероятность того, что в этих играх «${team_name}» ${vopr} ${kolvo}.`,
		answers,
		preference: [gameCounts, questionTypes],
	});
})();
//Refactoring Александра Суматохина, помогала Диана Белова
// 832613
// 83328C
// 59F90B
// 151D87

