(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let key = '804603';
		let preference = ['howMany', 'howManyGot']; // «Сколько пар…» / «Сколько получилось пар…»
		let rand = getSelectedPreferenceFromList(key, preference);

		let rowsCount = sl(3, 9);
		let columnsCount = sl(3, 9);

		let cells = [];
		for (let i = 0; i < rowsCount; i++) {
			cells[i] = [];
			for (let j = 0; j < columnsCount; j++)
				cells[i][j] = sl1();
		}

		let differentColorsPairs = 0;
		let blackPairs = 0;
		for (let i = 0; i < rowsCount; i++)
			for (let j = 0; j < columnsCount; j++) {
				if (j + 1 < columnsCount) {
					if (cells[i][j] !== cells[i][j + 1])
						differentColorsPairs++;
					else if (cells[i][j])
						blackPairs++;
				}
				if (i + 1 < rowsCount) {
					if (cells[i][j] !== cells[i + 1][j])
						differentColorsPairs++;
					else if (cells[i][j])
						blackPairs++;
				}
			}

		let allPairs = rowsCount * (columnsCount - 1) + columnsCount * (rowsCount - 1);
		let whitePairs = allPairs - differentColorsPairs - blackPairs;
		genAssert(whitePairs > 0, 'Пар соседних клеток белого цвета не должно быть нулём');

		NAtask.setTask({
			text: 'Клетки таблицы $' + rowsCount + '\\times' + columnsCount + '$ раскрашены в чёрный и белый цвета так, ' +
				'что получилось ' + chislitlx(differentColorsPairs, 'пара', 'v$') + ' соседних клеток разного цвета и ' +
				chislitlx(blackPairs, 'пара', 'v$') + ' соседних клеток чёрного цвета. ' +
				'(Клетки считаются соседними, если у них есть общая сторона.) ' +
				['Сколько пар соседних клеток белого цвета?', 'Сколько получилось пар соседних клеток белого цвета?'][rand],
			answers: whitePairs,
			preference: [preference],
		});
	});
})();
// ФИПИ: 0C46FB 205E02 270CDC DD63E5 734263 5B9630 7D637B 2EC5A8 AB6964 A6F514 FCF9B5 EA73D3 FEB942
