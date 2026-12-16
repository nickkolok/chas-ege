(function() {
	'use strict';
	// Число таблеток выбирается первым, от 2 до 9. При выборе вместе с данными ответ 5 выпадал
	// в каждой третьей задаче: подходящих наборов с ним 80 из 227, с ответом 2 — 12.
	// Ответ 1 — единственный набор, поэтому его нет
	var tabletki = sluchch(2, 9);
	retryWhileError(function() {
		NAinfo.requireApiVersion(0, 0);
		var vestab = sluchch(10, 30); //  вес таблетки
		var protsent = sluchch(2, 10); //  процент активного в-ва
		var vozr = sluchch(6, 12); //  возраст
		var doza = sluchch(1, 3, 0.5); //  доза активного в-ва
		var vozrmas = ['трёх', 'четырёх', 'пяти'].iz(1);
		// Вес ребёнка — из числа таблеток, а не наугад: подходит примерно каждый 80-й набор,
		// а угаданный вес с ответом 2 подходил один раз из ~2000 и не укладывался в 10000 попыток
		var vozves = tabletki * (vestab / 100) * protsent / doza;
		genAssert(vozves >= 3 && vozves <= 6 && (2 * vozves).isAlmostInteger(), 'Вес ребёнка — от 3 до 6 кг с шагом 0,5');
		vozves = (2 * vozves).round() / 2;
		var otwet = (vozves * doza) / ((vestab / 100) * protsent);
		// isAlmostInteger, а не isZ: 4,5·1/(0,15·6) в double — 5,000000000000001, и isZ
		// отбрасывал 24 годных набора из 227
		genAssert(otwet.isAlmostInteger(), 'Необходимо целое количество таблеток');
		genAssert(otwet.round() == tabletki, 'Другое число таблеток');
		NAtask.setTask({
			text: 'Одна таблетка лекарства весит ' + vestab + ' мг и содержит ' + protsent +
				'% активного вещества. Ребёнку в возрасте до ' + vozr + ' месяцев врач прописывает ' + doza +
				' мг активного вещества на каждый килограмм веса в сутки.' +
				' Сколько таблеток этого лекарства следует дать ребёнку в возрасте ' + vozrmas + ' месяцев и весом ' + vozves +
				' кг в течение суток?',
			answers: otwet.round(),
		});
		NAtask.modifiers.allDecimalsToStandard();
	}, 10000);
})();
