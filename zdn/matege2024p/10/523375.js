(function() { 'use strict'; retryWhileError(function() {
	let k = sl(1, 15);
	let n = sl(1, 5);
	let x = sl(Math.max(5, k + 1), 50);
	// Время в пути равно 2sx/(x² − k²). Выбираем расстояние с целым временем.
	const denominator = x * x - k * k;
	const step = denominator / denominator.nod(2 * x);
	const min = Math.ceil(20 / step);
	const max = Math.floor(Math.min(200, (22 - n) * denominator / (2 * x)) / step);
	genAssert(min <= max);
	let s = step * sl(min, max);
	let duration = n + 2 * s * x / denominator;
	let a = sl(1, Math.min(14, 23 - duration));
	let b = a + duration;

	let the_activeFloatingVehicle = sklonlxkand(["пароход","теплоход","каяк","корабль","паром","катер"].iz());
	let the_orderToFind = decor.orderToFind.iz();

	NAtask.setTask({
		text:
			'' + the_activeFloatingVehicle.ie.toZagl() +' в ' + a + ':00 вышел по течению реки из пункта A в пункт B, расположенный в '+
			s + ' км от A. Пробыв в пункте B ' + chislitlx(n, 'час') + ', ' +  the_activeFloatingVehicle.ie +
			' отправился назад и вернулся в пункт A в ' + b + ':00 того же дня. ' + the_orderToFind.toZagl() + ' собственную скорость ' +
			the_activeFloatingVehicle.re +', если известно, что скорость течения реки равна ' + k + ' км/ч. Ответ дайте в км/ч.',
		answers: x,
		authors: ['VeronikaKit'],
	});
	NAtask.modifiers.allDecimalsToStandard(/*true*/);
}, 2000);})();
//VeronikaKit
//Решу ЕГЭ 523375
