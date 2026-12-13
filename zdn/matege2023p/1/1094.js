(function () {
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let a = sl(2, 89);
		let b = slKrome(a, 1, a - 1);
		genAssert(b / a >= 0.2 && b / a <= 0.95, 'Нечитаемый масштаб рисунка');
		genAssertZ1000(b / a, 'Нецелый ответ');

		let vertices = ['A', 'B', 'C', 'H'];

		let paint1 = function (ctx) {
			// AC = BC; H is the orthogonal projection of A onto line BC.
			const rise = Math.sqrt(a * a - b * b);
			const height = a * rise / (2 * b);
			const scale = 300 / Math.max(a, height);
			const point = (x, y) => [50 + x * scale, 350 - y * scale];
			const A = point(0, 0), B = point(a, 0), C = point(a / 2, height);
			const H = point(a - b * b / a, b * rise / a);
			ctx.lineWidth = 2;
			ctx.strokeStyle = om.secondaryBrandColors.iz();
			ctx.drawLine(...A, ...B);
			ctx.drawLine(...B, ...C);
			ctx.drawLine(...C, ...A);
			ctx.drawLine(...A, ...H);
			if (b * b > a * a / 2) ctx.drawLine(...C, ...H);
			ctx.strokeInMiddleOfSegment(...C, ...A, 10);
			ctx.strokeInMiddleOfSegment(...C, ...B, 10);
			ctx.font = "23px liberation_sans";
			[A, B, C, H].forEach((p, i) => ctx.fillText(vertices[i], p[0] + (i === 0 || i === 2 ? -25 : 10), p[1] + (i < 2 ? 25 : -10)));
		};

		NAtask.setTask({
			text: 'В треугольнике $ABC$ ' + ['$AC=BC$', '$AB=' + a + '$', '$AH$ — высота', '$BH=' + b + '$'].shuffleJoin(', ') + '. Найдите косинус $BAC$.',
			answers: b / a,
			author: ['Суматохина Александра']
		});
		NAtask.modifiers.variativeABC(vertices);
		NAtask.modifiers.addCanvasIllustration({
			width: 400,
			height: 400,
			paint: paint1,
		});
	}, 1000);
})();
