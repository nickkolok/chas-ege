(function() {
	retryWhileError(function() {
		
		let key = '245340';
		let preference = ['volumeOfPyramid', 'volumeOfPrism'];
		let randQuestion = getSelectedPreferenceFromList(key, preference);
		let randReverse = sl1();

		let prism = new RegularPrism({
			height: sl(10, 30),
			baseSide: sl(10, 50),
			numberSide: 3
		});

		let pyr = new Pyramid({
			height: prism.height,
			baseArea: prism.baseArea.ceil(),
		});

		let letter = ['A', 'B', 'C', 'A₁', 'B₁', 'C₁'];
		const strok = [5, 4];
		const matrixPrism = prism.connectionMatrix;
		// Невидимые рёбра AC, BC и CC₁.
		matrixPrism[1][0] = matrixPrism[1][1] = matrixPrism[4][2] = strok;
		// Диагонали боковых граней, ограничивающие пирамиду.
		if (randReverse) {
			matrixPrism[3][2] = matrixPrism[2][2] = strok;
		} else {
			matrixPrism[4][0] = matrixPrism[4][1] = strok;
		}

		let vert = [
			['A', 'B', 'C'],
			['A_1', 'B_1', 'C_1']
		];
		vert = (randReverse) ? vert.reverse() : vert;
		vert = vert[0].concat(['C_1', 'C'][randReverse]);

		// Условный масштаб рисунка, чтобы у узких призм не сливались подписи.
		const camera = {
			x: 0, y: 0, z: 0, scale: 1,
			rotationX: -Math.PI / 2 + 0.38,
			rotationY: 0,
			rotationZ: Math.PI / 4,
		};
		const scale = 142 / prism.radiusOfCircumscribedCircle;
		const point2DPar = prism.verticesOfFigure.map(({x, y, z}) =>
			project3DTo2D({x: x * scale, y: y * scale, z: z * 222 / prism.height}, camera)
		);

		let paint1 = function(ctx) {
			let h = 400;
			let w = 400;
			ctx.translate(h / 2, w / 2);
			ctx.lineWidth = 2;
			ctx.strokeStyle = om.secondaryBrandColors[0];
			ctx.drawFigure(point2DPar, matrixPrism);
			ctx.font = '26px liberation_sans';
			ctx.textAlign = 'center';
			const offsets = [[14, 29], [-16, 28], [25, -4], [23, 3], [-22, 1], [0, -9]];
			point2DPar.forEach(({x, y}, i) =>
				ctx.fillText(letter[i], x + offsets[i][0], y + offsets[i][1]));
		};

		NAinfo.requireApiVersion(0, 2);
		NAtask.setTask({
			text: ['Найдите ', 'Дана пирамида $' + vert.shuffleJoin('') + '$, площадь основания которой равна $' +
				pyr.baseArea + '$, а высота, проведённая к этому основанию, равна $' + pyr.height + '$. Найдите '
			][randQuestion],
			questions: [{
				text: 'объём',
				answers: [pyr.volume, pyr.volume * 3][randQuestion],
			}, ],
			postquestion: [' многогранника, ' +
				'вершинами которого являются вершины $' + vert.shuffleJoin(', ') +
				'$ правильной треугольной призмы ' +
				'$ABCA_1B_1C_1$, площадь основания которой равна $' + pyr.baseArea + '$, а боковое ребро равно $' + prism.height +
				'$', ' прямой призмы с вершинами $' + ['A', 'B', 'C', 'A_1', 'B_1', 'C_1'].shuffleJoin(', ') + '$'
			][randQuestion] + '.',
			analys: '',
			preference,
			author: ['Суматохина Александра']
		});
		NAtask.modifiers.allDecimalsToStandard(true);
		NAtask.modifiers.assertSaneDecimals();
		NAtask.modifiers.variativeABC(letter);

		NAtask.modifiers.addCanvasIllustration({
			width: 400,
			height: 400,
			paint: paint1,
		});
	}, 100000);
})();
/*
Решу ЕГЭ
245340 266513 266741 501705 501747 501980 519509 266515 266517 266519 266521 266523 266525 266527 266529 266531 266533 266535 266537 266539 266541 266543 266545 266547 266549 266551 266553 266555 266557 266559 266561 266563 266565 266567 266569 266571 266573 266575 266577 266579 266581 266583 266585 266587 266589 266591 266593 266595 266597 266599 266601 266603 266605 266607 266609 266611 266613 266615 266617 266619 266621 266623 266625 266627 266629 266631 266633 266635 266637 266639 266641 266643 266645 266647 266649 266651 266653 266655 266657 266659 266661 266663 266665 266667 266669 266671 266673 266675 266677 266679 266681 266683 266685 266687 266689 266691 266693 266695 266697 266699 266701 266703 266705 266707 266709 266711 266713 266715 266717 266719 266721 266723 266725 266727 266729 266731 266733 266735 266737 266739 266743 266745
*/
