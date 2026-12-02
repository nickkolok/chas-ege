(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let key = '420741';
		let preference = ['findEntrances', 'findFloors']; // вопрос: подъездов или этажей
		let rand = getSelectedPreferenceFromList(key, preference);

		let keyWording = '420741w';
		let preferenceWording = ['allFloors', 'anyEntrance']; // «на всех этажах» / «на каждом этаже в любом подъезде»
		let randWording = getSelectedPreferenceFromList(keyWording, preferenceWording);

		// Три простых множителя дают единственный набор
		// «этажи > квартир на этаже > подъездов > 1».
		let primeList = [2, 3, 5, 7, 11, 13, 17, 19];
		let chosen = primeList.iz(3).sort((a, b) => b - a);
		let floorsCount = chosen[0];
		let flatsPerFloor = chosen[1];
		let entrancesCount = chosen[2];
		let flatsCount = floorsCount * flatsPerFloor * entrancesCount;

		NAtask.setTask({
			text: 'Во всех подъездах дома одинаковое число этажей, а ' +
				['на всех этажах', 'на каждом этаже в любом подъезде'][randWording] + ' одинаковое число квартир. ' +
				'При этом число этажей в доме больше числа квартир на этаже, число квартир на этаже больше числа ' +
				'подъездов, а число подъездов больше одного. Сколько ' +
				['подъездов', 'этажей'][rand] + ' в доме, если всего в нём $' + flatsCount + '$ квартир?',
			answers: [entrancesCount, floorsCount][rand],
			preference: [preference, preferenceWording],
		});
	});
})();
// ФИПИ: 066B85 56784E 57A800 56D012 918794 8B6B93 7DC8ED 83DCE6 F84E31 6564BC C76854 EEB635 95F091
