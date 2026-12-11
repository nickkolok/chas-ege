(function() {
	retryWhileError(function() {
		'use strict';
		NAinfo.requireApiVersion(0, 2);

		// Нули функции f — четыре различных целых корня произведения.
		// Ненулевой множитель при нормировке графика их не меняет.
		let firstRoot = sl(-8, -4);
		let rootStep = sl(2, 3);
		let roots = [0, 1, 2, 3].map(index => firstRoot + index * rootStep);
		let coefficients = roots.reduce((polynomial, root) => polynomial.mn_umn([-root, 1]), [1]);
		let primitive = coefficients.mn_pervoobr();
		let minX = roots[0] - 1;
		let maxX = roots[3] + 1;
		let values = [minX].concat(roots, [maxX]).map(x => primitive.mn_vychisl(x));
		let bottom = Math.min.apply(null, values);
		let top = Math.max.apply(null, values);
		let scale = sl1() ? 12 / (top - bottom) : -12 / (top - bottom);
		let shift = -(top + bottom) * scale / 2;
		let func = x => primitive.mn_vychisl(x) * scale + shift;
		let visibleValues = [minX].concat(roots, [maxX]).map(func);
		for (let index = 1; index < visibleValues.length; index++) {
			genAssert(Math.abs(visibleValues[index] - visibleValues[index - 1]) >= 1.5,
				'Соседние экстремумы должны быть различимы');
		}
		let left = sl(minX + 1, maxX - 2);
		let right = sl(left + 1, maxX - 1);
		let segment = [left, right];
		NAtask.setTask({
			text: 'На рисунке изображён график $y = F(x)$ одной из первообразных некоторой функции ' +
				'$f(x)$, определённой на интервале $(' + minX + ';' + maxX + ')$. ' +
				'Пользуясь рисунком, определите количество целочисленных решений уравнения $f(x)=0$ на отрезке $[' +
				left + ';' + right + ']$.',
			answers: roots.filter(root => root >= left && root <= right).length,
			authors: 'Суматохина Александра',
		});
		NAtask.modifiers.addCanvasIllustration({
			width: 500,
			height: 400,
			paint: paintSpline({
				func: func,
				minX: minX,
				maxX: maxX,
				minY: -9,
				maxY: 8,
				scale: 20,
				lineWidth: 0.07,
			}),
		});
		NAtask.modifiers.allDecimalsToStandard();
	}, 20000);
})();

//323077 323081 323083 323171 323173 323175 323177 323179 509572 509919 523988 524015 548505 559595 323085 323087 323089 323091 323093 323095 323097 323099 323101 323103 323105 323107 323109 323111 323113 323115 323117 323119 323121 323123 323125 323127 323129 323131 323133 323135 323137 323139 323141 323143 323145 323147 323149 323151 323153 323155 323157 323159 323161 323163 323165 323167 323169 323181
