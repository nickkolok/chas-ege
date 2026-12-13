(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let key = '3517';
		// path — путь за n-ю секунду (7064E6, 9F0DED);
		// speedIncrease — приращение скорости за n-ю секунду (AAF5F8, 8D88A4)
		let preference = ['path', 'speedIncrease'];
		let rand = getSelectedPreferenceFromList(key, preference);

		let g = 10;
		let text, answer, analys;

		if (rand === 0) {
			let tTotal = sl(2, 10, 1);
			let n = sl(1, tTotal, 1);

			let sN = g * n * n / 2; // путь за n секунд
			let sPrev = g * (n - 1) * (n - 1) / 2; // путь за n − 1 секунд
			let path = sN - sPrev; // путь за n-ю секунду

			let ordinalName = ordinalNumber(n, 'v', 1);

			genAssert(path.isAlmostInteger(), 'Путь не целое число');

			text = 'Тело свободно падает по вертикали с нулевой начальной скоростью ' +
				'в течение ' + tTotal + ' с. Сопротивление воздуха пренебрежимо мало. ' +
				'Какой путь пройдёт тело за ' + ordinalName + ' секунду от начала движения? ' +
				'Ответ запишите в метрах.';
			answer = path;
			analys = 'Путь, пройденный телом за время $t$ при свободном падении без начальной скорости, ' +
				'определяется формулой $s = \\frac{gt^2}{2}$. ' +
				'Найдём путь, пройденный телом за ' + n + ' с' + (n > 1 ? ' и за ' + (n - 1) + ' с' : '') + ': ' +
				'$$s_{' + n + '} = \\frac{' + g + ' \\cdot ' + n + '^2}{2} = ' +
				sN + ' \\text{ м}' +
				(n > 1 ? ', \\quad s_{' + (n - 1) + '} = \\frac{' + g + ' \\cdot ' + (n - 1) + '^2}{2} = ' +
				sPrev + ' \\text{ м}' : '') +
				'.$$ ' +
				'Путь за ' + ordinalName + ' секунду равен ' +
				(n > 1 ? 'разности этих величин: ' : 'этому значению: ') +
				'$$s = ' +
				(n > 1 ? sN + ' - ' + sPrev + ' = ' : '') +
				path + ' \\text{ м}.$$ ' +
				'Таким образом, за ' + ordinalName + ' секунду тело пройдёт путь $' + path + '$ м.';
		} else {
			let n = sl(2, 10, 1);
			let ordinalName = ordinalNumber(n, 'v', 1);
			let vN = g * n; // скорость через n секунд
			let vPrev = g * (n - 1); // скорость через n − 1 секунд
			let dv = vN - vPrev;

			// Две формулировки ФИПИ: AAF5F8 и 8D88A4
			text = [
				'Тело свободно падает с большой высоты с нулевой начальной скоростью. ' +
					'Сопротивление воздуха пренебрежимо мало. ' +
					'На сколько увеличится модуль скорости тела за ' + ordinalName + ' секунду падения?',
				'Тело свободно падает с нулевой начальной скоростью. ' +
					'Сопротивление воздуха пренебрежимо мало. ' +
					'На сколько увеличится скорость падения тела за ' + ordinalName + ' секунду от начала движения?',
			].iz() + ' Ответ запишите в м/с.';
			answer = dv;
			analys = 'При свободном падении без начальной скорости модуль скорости растёт по закону $v = gt$. ' +
				'Через ' + (n - 1) + ' с от начала падения $v_{' + (n - 1) + '} = ' + g + ' \\cdot ' + (n - 1) + ' = ' + vPrev + '$ м/с, ' +
				'через ' + n + ' с $v_{' + n + '} = ' + g + ' \\cdot ' + n + ' = ' + vN + '$ м/с. ' +
				'За ' + ordinalName + ' секунду скорость увеличится на ' +
				'$$\\Delta v = ' + vN + ' - ' + vPrev + ' = ' + dv + ' \\text{ м/с}.$$ ' +
				'Это приращение одинаково для любой секунды падения: $\\Delta v = g \\cdot 1\\text{ с} = ' + g + '$ м/с.';
		}

		NAtask.setTask({
			text: text,
			answers: answer,
			analys: analys,
			preference: [preference],
		});
	}, 1000);
})();
//https://phys-oge.sdamgia.ru/problem?id=26186
// https://github.com/nickkolok/chas-ege/issues/3517
// ФИПИ 7064E6 9F0DED AAF5F8 8D88A4
