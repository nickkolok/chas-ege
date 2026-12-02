(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let names = om.childMaleNames;
		let hostAndGuest = names.iz(2);
		let host = sklonlxkand(hostAndGuest[0]);
		let guest = sklonlxkand(hostAndGuest[1]);
		let porchNumber = sl(5, 12);
		let floorsTotal = sl(5, 12);
		let flatsPerFloor = sl(2, 6);
		let flatNumber = sl((porchNumber - 1) * floorsTotal * flatsPerFloor + 1,
			porchNumber * floorsTotal * flatsPerFloor);

		// число квартир на этаже должно определяться однозначно
		let variants = 0;
		for (let q = 1; q <= 60; q++)
			if ((porchNumber - 1) * floorsTotal * q < flatNumber &&
				flatNumber <= porchNumber * floorsTotal * q)
				variants++;
		genAssert(variants === 1, 'число квартир на этаже должно определяться однозначно');

		let floorNumber = Math.ceil((flatNumber - (porchNumber - 1) * floorsTotal * flatsPerFloor) / flatsPerFloor);
		let floorStems = ['пяти', 'шести', 'семи', 'восьми', 'девяти', 'десяти', 'одиннадцати', 'двенадцати'];

		NAtask.setTask({
			text: host.ie.toZagl() + ' пригласил ' + guest.ve + ' в гости, сказав, что живёт в ' +
				ordinalNumber(porchNumber, 'p', 0) + ' подъезде в квартире № $' + flatNumber +
				'$, а этаж сказать забыл. Подойдя к дому, ' + guest.ie + ' обнаружил, что дом ' +
				floorStems[floorsTotal - 5] + 'этажный. На каком этаже живёт ' + host.ie + '? ' +
				['(Во всех подъездах число квартир на этаже одинаково, нумерация квартир в доме начинается с единицы.)',
					'(На всех этажах число квартир одинаково, нумерация квартир в доме начинается с единицы.)',
					'(На всех этажах число квартир одинаково, номера квартир в доме начинаются с единицы.)'].iz(),
			answers: floorNumber,
		});
	}, 1000);
})();
// ФИПИ: E48CEC 688BFE C5BC35 4A7B82 8A8382 8EACC7 EAB5D3
