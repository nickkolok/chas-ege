(function() {
	retryWhileError(function() {
		// Коэффициент до 27 — намеренно: слишком длинные ответы при необходимости отсекаются
		// не здесь, а на уровне движка. Пары величин одной степени (ответ равен данному числу,
		// например «площадь грани» и «площадь полной поверхности») тоже оставлены намеренно:
		// ученик должен понимать, что такие величины меняются прямо пропорционально
		let ratio = sl(2, 27);
		// Ребро — только для рисунка: в текст и ответ оно не входит. Случайное ребро от 1
		// до 5 при maxScale 50 давало крошечный тетраэдр (около 5% задач)
		let baseSide = 10;

		NAinfo.requireApiVersion(0, 2);
		let pyr1 = new RegularPyramid({
			height: (6).sqrt() * baseSide / 3,
			baseSide: baseSide,
			numberSide: 3
		});

		lx_declareClarifiedPhrase('площадь', 'грани');
		lx_declareClarifiedPhrase('площадь', 'полной поверхности');
		let measurements = [
			{ name: 'ребро', power: 1, all: true }, // «если все его рёбра увеличить», как в 27085
			{ name: 'высота', power: 1 },
			{ name: 'площадь грани', power: 2 },
			{ name: 'площадь полной поверхности', power: 2 },
			{ name: 'объём', power: 3 },
		].iz(2);
		measurements[1].primary = true;

		let camera = {
			x: 0,
			y: 0,
			z: 0,
			scale: 1,

			// Ракурс как на рисунках в учебниках: основание видно сплющенным треугольником,
			// вершина сверху, штрихом — только дальнее ребро основания
			rotationX: -Math.PI / 2 + Math.PI / 9,
			rotationY: 0,
			rotationZ: -Math.PI / 10,
		};

		let point2DPyr = pyr1.verticesOfFigure.map((coord3D) => project3DTo2D(coord3D, camera));

		point2DPyr = autoScale(pyr1.verticesOfFigure, camera, point2DPyr, {
			startX: -360 / 2,
			finishX: 360 / 2,
			startY: -360 / 2,
			finishY: 360 / 2,
			maxScale: 50,
			step: 0.1,
		});

		// Грани тетраэдра: основание и три боковые; невидимые рёбра считает dashHiddenEdges()
		let faces = [[0, 1, 2], [0, 1, 3], [1, 2, 3], [2, 0, 3]];
		let matrixPyr = dashHiddenEdges(pyr1.connectionMatrix, faces,
			facesVisibility(pyr1.verticesOfFigure, point2DPyr, faces), [5, 4]);

		let paint1 = function(ctx) {

			ctx.translateToCenter();
			ctx.lineWidth = 2;
			ctx.strokeStyle = om.secondaryBrandColors.iz();

			ctx.drawFigure(point2DPyr, matrixPyr);

		};
		NAtask.setDilationTask({
			measurements: measurements,
			figureName: 'правильный тетраэдр',
			dilationCoefficient: ratio,
			choosePhrase: 2,
		});
		NAtask.modifiers.addCanvasIllustration({
			width: 400,
			height: 400,
			paint: paint1,
		});
	}, 10000);

})();
// 27085 71885 73815 73817 73819 73821 73823 73825 73827 73829 73831 73833 518906 518953
// https://math-ege.sdamgia.ru/problem?id=27085
