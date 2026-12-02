(function() {
	'use strict';
	retryWhileError(function() {
		NAinfo.requireApiVersion(0, 0);
		var vestab = sluchch(10, 30); //  вес таблетки
		var protsent = sluchch(2, 10); //  процент активного в-ва
		var vozr = sluchch(6, 12); //  возраст
		var doza = sluchch(1, 3, 0.5); //  доза активного в-ва
		var vozrmas = ['трёх', 'четырёх', 'пяти'].iz(1);
		var vozves = sluchch(3, 6, 0.5);
		var otwet = (vozves * doza) / ((vestab / 100) * protsent);
		// isAlmostInteger, а не isZ: 4,5·1/(0,15·6) в double — 5,000000000000001, и isZ
		// отбрасывал 24 годных набора из 227
		genAssert(otwet.isAlmostInteger(), 'Необходимо целое количество таблеток');
		genAssert(otwet.round() < 10, 'Слишком много таблеток в день');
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
