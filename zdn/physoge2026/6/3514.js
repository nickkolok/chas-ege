(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let k = sl(50, 500, 50); // Жёсткость пружины в Н/м
		let xMax = sl(4, 6); // Край оси растяжений, см (у ФИПИ — 6 см)
		let x_vals = []; // Растяжение в см, засечки через 1 см
		for (let x = 0; x <= xMax; x++) {
			x_vals.push(x);
		}
		let F_vals = x_vals.map(function(x) { return k * x / 100; });
		
		let data = [];
		for(let i = 0; i < x_vals.length; i++){
			data.push([x_vals[i], F_vals[i]]);
		}

		let maxF = F_vals[F_vals.length - 1];
		// Ответ снимается в точке (xMax; maxF) — она должна быть узлом сетки
		genAssertAlmostInteger(maxF, 'Сила на краю графика — не целое число');
		let step = [1, 2, 4, 5, 10].find(function(s) { return maxF % s === 0 && maxF / s <= 10; });
		genAssert(step, 'Нет удобного шага оцифровки оси F');
		let yMax = maxF + step;
		let yTicks = [];
		for(let i = 0; i <= yMax; i += step){
			yTicks.push(i);
		}

		let xText = x_vals.last();
		let FText = maxF;

		NAtask.setTask({
			text: 'На рисунке представлен график зависимости силы упругости $F_{\\text{упр}}$, возникающей в пружине, ' +
				'от её растяжения $x$. Чему равна жёсткость пружины? Ответ дайте в Н/м.',
			answers: k,
			analys: 'По графику определяем, что при растяжении пружины на $x = ' + xText + '$ см $= ' + (xText/100) + '$ м сила упругости равна $F_{\\text{упр}} = ' + FText + '$ Н. ' +
				'Согласно закону Гука, $F_{\\text{упр}} = kx$, откуда жёсткость пружины $k = \\frac{F_{\\text{упр}}}{x} = \\frac{' + FText + '}{' + (xText/100) + '} = ' + k + '$ Н/м.',
		});
		NAtask.modifiers.allDecimalsToStandard(true);

		NAtask.modifiers.addJqplot({
			dataArray: [data],
			options: {
				axes: {
					xaxis: {
						label: 'x, см',
						min: 0,
						max: x_vals.last(),
						ticks: x_vals,
						tickOptions: {formatString: '%d'}, // целые подписи, без «1.0»
					},
					yaxis: {
						label: 'F<sub>упр</sub>, Н',
						min: 0,
						max: yMax,
						ticks: yTicks,
						tickOptions: {formatString: '%d'},
					}
				},
				seriesDefaults: {
					lineWidth: 2,
					showMarker: false, // на графике ФИПИ — сплошная прямая без точек
				}
			}
		});
	}, 1000);
})();
// https://github.com/nickkolok/chas-ege/issues/3514
//zer00player
// ФИПИ F30512
