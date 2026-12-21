(function() {
	retryWhileError(function() {
		const answerForms = ['directAnswer', 'scaledAnswer'];
		const direct = getSelectedPreferenceFromList('245341', answerForms) === 0;

		let key = '245341';
		let preference = ['volumeOfPyramid', 'volumeOfPrism'];
		let randQuestion = getSelectedPreferenceFromList(key, preference);
		let randReverse = sl1();

		// Многогранник занимает две трети объёма призмы.
		const area = sl(2, 30) * 3;
		let prism = new RegularPrism({
			height: sl(10, 100),
			baseSide: direct && !randQuestion ? Math.sqrt(4 * area / Math.sqrt(3)) : sl(10, 100)*[(3).sqrt(), 1][randQuestion],
			numberSide: 3
		});

		let pyr = new Pyramid({
			height: 0.5*prism.baseSide*(3).sqrt(),
			baseArea: prism.baseSide*prism.height,
		});

		let letter = ['A', 'B', 'C', 'A₁', 'B₁', 'C₁'];
		const strok = [5, 4];
		const matrixPrism = prism.connectionMatrix;
		// Невидимые рёбра AC, BC и CC₁.
		matrixPrism[1][0] = matrixPrism[1][1] = matrixPrism[4][2] = strok;

		let vert = [
			['A', 'B', 'C',],
			['A_1', 'B_1', 'C_1']
		];
		vert = (randReverse) ? vert.reverse() : vert;
		vert = vert[0].concat(vert[1].iz(2));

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
			const offsets = [[14, 29], [-16, 28], [-20, -8], [23, 3], [-22, 1], [0, -9]];
			point2DPar.forEach(({x, y}, i) =>
				ctx.fillText(letter[i], x + offsets[i][0], y + offsets[i][1]));
		};

		NAinfo.requireApiVersion(0, 2);
		NAtask.setTask({
			text: ['Найдите ', 'Дана пирамида $' + vert.shuffleJoin('') + '$, площадь основания которой равна $' +
				pyr.baseArea + '$, а высота, проведённая к этому основанию, равна $' + (pyr.height.pow(2)).texsqrt(1) + '$. Найдите '
			][randQuestion],
			questions: [{
				text: 'объём',
				answers: direct && !randQuestion ? 2 * area * prism.height / 3 : [pyr.volume, prism.volume][randQuestion],
			}, ],
			postquestion: [' многогранника, ' +
				'вершинами которого являются вершины $' + vert.shuffleJoin(', ') +
				'$ правильной треугольной призмы ' +
				'$ABCA_1B_1C_1$, площадь основания которой равна $' + (direct ? area : (prism.baseArea.pow(2)).texsqrt(1)) + '$, а боковое ребро равно $' + prism.height +
				'$', ' прямой призмы с вершинами $' + ['A', 'B', 'C', 'A_1', 'B_1', 'C_1'].shuffleJoin(', ') + '$'
			][randQuestion] + '.',
			author: ['Суматохина Александра'],
			preference: [preference, answerForms],
		});
		if (!direct || randQuestion)
			NAtask.modifiers.multiplyAnswerBySqrt(12);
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
245341 266747 266749 266751 266753 266755 266757 266759 266761 266763 266765 266767 266769 266771 266773 266775 266777 266779 266781 266783 266785 266787 266789 266791 266793 266795 266797 266799 266801 266803 266805 266807 266809 266811 266813 266815 266817 266819 266821 266823 266825 266827 266829 266831 266833 266835 266837 266839 266841 266843 266845 266847 266849 266851 266853 266855 266857 266859 266861 266863 266865 266867 266869 266871 266873 266875 266877 266879 266881 266883 266885 266887 266889 266891 266893 266895 266897 266899 266901 266903 266905 266907 266909 266911 266913 266915 266917 266919 266921 266923 266925 266927 266929 266931 266933 266935 266937 266939 266941 266943 266945 266947 266949 266951 266953 266955 266957 266959 266961 266963 266965 266967 266969 266971 266973 266975 266977 266979
*/
