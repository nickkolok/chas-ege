//43. Задание 4 № 320194
//В группе туристов 30 человек. Их вертолётом в несколько приёмов забрасывают
//в труднодоступный район по 6 человек за рейс.
//Порядок, в котором вертолёт перевозит туристов, случаен.
//Найдите вероятность того, что турист П. полетит первым рейсом вертолёта.


(function() {
	'use strict';
	NAinfo.requireApiVersion(0, 0);
	const initial = 'АБВДИКЛМНПРСТЮЯ'.split('').iz();

	const key = '320194';
	const preference = ['lastFlight', 'penultimateFlight', 'firstFlight'];
	for (let i = 2; i <= 20; i++)
		preference.push('flight' + i);

	const selected = (nabor.preferences && nabor.preferences[key]) || [];
	const index = preference.some(name => selected.includes(name))
		? getSelectedPreferenceFromList(key, preference) : -1;
	// Первые два пункта списка обозначают последний и предпоследний рейсы.
	const minFlights = Math.max(3, index - 1);
	let reis, flights, answers;
	do {
		reis = sluchch(3, 7);
		flights = sluchch(minFlights, 20);
		answers = 1 / flights;
	} while ((answers * 10000) % 100 !== 0);

	const vsego = reis * flights;
	const order = index < 0 ? sl(0, flights + 1) : index;
	const flight = order < 2 ? ['последним', 'предпоследним'][order] : om.porchisl[order - 1].t[0];

	NAtask.setTask({
		text: 'В группе туристов ' + chislitlx(vsego, 'человек') + '. Их вертолётом доставляют ' +
			'в труднодоступный район, перевозя по ' + chislitlx(reis, 'человек') + ' за рейс. ' +
			'Порядок, в котором вертолёт перевозит туристов, случаен. ' +
			'Найдите вероятность того, что турист ' + initial + '., входящий в состав группы, полетит ' + flight + ' рейсом вертолёта.',
		answers,
		preference: [preference],
	});
})();

//committed by SugarHedgehog, fixed by Диана Белова
// 320194 516289 516322 530392 530424 321501 321503 321505 321507 321509 321511 321513 321515 321517 321519 321521 321523 321525 321527 321529 321531 321533 321535 321537 321539 321541 321543 321545 321547 321549 321551 321553 321555 321557 321559 321561 321563 321565 321567 321569 321571 321573 321575 321577 321579 321581 321583 321585 321587
