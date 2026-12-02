(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		// Периметры: верхний левый, верхний правый и нижний правый прямоугольники
		let perimTL = sl(6, 45);
		let perimTR = sl(3, 35);
		let perimBR = sl(2, 20);
		genAssert(perimTL + perimBR - perimTR >= 2, 'периметр четвёртого прямоугольника должен быть не меньше двух');
		genAssert(new Set([perimTL, perimTR, perimBR]).size === 3, 'периметры должны различаться');

		let paint1 = function (ct) {
			let edgeColor = om.secondaryBrandColors.iz();
			ct.lineWidth = 2;
			ct.strokeStyle = edgeColor;
			ct.strokeRect(40, 30, 320, 220);
			ct.drawLine(230, 30, 230, 250);
			ct.drawLine(40, 170, 360, 170);
			ct.fillStyle = edgeColor;
			ct.font = '20px serif';
			ct.textAlign = 'center';
			ct.textBaseline = 'middle';
			ct.fillText(String(perimTL), 135, 100);
			ct.fillText(String(perimTR), 295, 100);
			ct.fillText(String(perimBR), 295, 210);
			ct.fillText('?', 135, 210);
		};

		NAtask.setTask({
			text: 'Прямоугольник разбит на четыре меньших прямоугольника двумя прямолинейными разрезами. ' +
				'Периметры трёх из них (см. рис.) равны $' + perimTL + '$, $' + perimTR + '$ и $' + perimBR +
				'$. Найдите периметр четвёртого прямоугольника.',
			answers: perimTL + perimBR - perimTR,
		});
		NAtask.modifiers.addCanvasIllustration({
			width: 400,
			height: 280,
			paint: paint1,
		});
	}, 1000);
})();
// ФИПИ: 9BC018 205529
