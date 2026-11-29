(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let V = sl(1, 20);
		let Vm3 = V / 1000;
		let rho = slKrome(r => (r * V) % 1000 !== 0, 500, 13500, 500); // не плотнее ртути (13 600 кг/м³)
		let m = rho * V / 1000; // именно так, а не rho * Vm3: погрешность double

		NAtask.setTask({
			text: 'Определите плотность жидкого вещества, целиком заполняющего ведро ёмкостью $' + V + '$ л, ' +
				'если масса вещества равна $' + m + '$ кг. Ответ дайте в кг/м$^3$.',
			answers: rho,
			analys: 'Плотность вещества определяется как отношение его массы к объёму: ' +
				'$$\\rho = \\frac{m}{V}.$$ ' +
				'Переведём объём в СИ: $' + V + '$ л = $' + V + ' \\cdot 10^{-3}$ м$^3$ = $' + Vm3 + '$ м$^3$. ' +
				'Тогда плотность равна: ' +
				'$$\\rho = \\frac{' + m + '}{' + Vm3 + '} = ' + rho + ' \\text{ кг/м}^3.$$ ' +
				'Таким образом, плотность вещества составляет $' + rho + '$ кг/м$^3$.',
		});
		NAtask.modifiers.allDecimalsToStandard(true);
	}, 1000);
})();
// https://github.com/nickkolok/chas-ege/issues/3503
//zer00player
// ФИПИ 250AC0
