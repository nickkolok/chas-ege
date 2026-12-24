(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let flatsTotal = sl(10, 20);
		let flatsWord = ['десять', 'одиннадцать', 'двенадцать', 'тринадцать', 'четырнадцать',
			'пятнадцать', 'шестнадцать', 'семнадцать', 'восемнадцать', 'девятнадцать', 'двадцать'][flatsTotal - 10];
		let maxPeople = sl(3, 4);
		// диапазоны «с 1-й по lastFlat-ю» и «с firstFlat-й по N-ю»
		let lastFlat = sl(Math.ceil(flatsTotal / 2), flatsTotal - 1);
		let firstFlat = sl(2, lastFlat);
		let commonFlats = lastFlat - firstFlat + 1; // перекрытие диапазонов
		let beforeFlats = firstFlat - 1;
		let afterFlats = flatsTotal - lastFlat;

		// жители перекрытия; в квартирах до перекрытия — по одному человеку,
		// после перекрытия — по максимуму, поэтому ответ определяется однозначно
		let commonPeople = sl(commonFlats, commonFlats * maxPeople);
		let sumFirst = commonPeople + beforeFlats;
		let sumSecond = commonPeople + afterFlats * maxPeople;

		// самопроверка: пересечение трёх оценок для X — ровно одно число
		let lowerX = Math.max(commonFlats, sumFirst - beforeFlats * maxPeople, sumSecond - afterFlats * maxPeople);
		let upperX = Math.min(commonFlats * maxPeople, sumFirst - beforeFlats, sumSecond - afterFlats);
		genAssert(lowerX === upperX, 'число жителей в общих квартирах должно определяться однозначно');

		NAtask.setTask({
			text: 'В доме всего ' + flatsWord + ' ' + ['квартир, их номера от', 'квартир с номерами от'].iz() +
				' $1$ до $' + flatsTotal + '$. В каждой квартире живёт ' +
				['не меньше одного и не больше', 'не менее одного и не более'].iz() + ' ' +
				['трёх', 'четырёх'][maxPeople - 3] + ' человек. В квартирах с $1$-й по $' + lastFlat +
				'$-ю включительно живёт суммарно ' + chislitlx(sumFirst, 'человек', 'v$') +
				', а в квартирах с $' + firstFlat + '$-й по $' + flatsTotal + '$-ю включительно живёт суммарно ' +
				chislitlx(sumSecond, 'человек', 'v$') + '. Сколько всего человек живёт в этом доме?',
			answers: sumFirst + sumSecond - commonPeople,
		});
	}, 2000);
})();
// ФИПИ: 26BEB3 549A5A 05F3FF 1C9309 5A87A0 9F1269 25DEF0 910216 4B2D82 9B4FC1 C131B8 1E3E63
