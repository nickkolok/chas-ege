(function() {
	retryWhileError(function() {
		NAinfo.requireApiVersion(0, 2);
		let rand = sl1();
		let [triangle, ratio] = [
			['исходной', 4 / 3],
			['отсечённой', 1 / 3]
		].iz();
		let trapezoid = 'призмы, у которой в основании трапеция';
		let question = [trapezoid, triangle + ' треугольной призмы'];

		let number = sl(5, 100);
		let answ = !rand ? number * ratio : number / ratio;

		genAssertZ1000(answ);

		if (!rand) question = question.reverse();


		// Чертёж — как у 27068: треугольная призма и сечение через среднюю линию основания.
		// ctx.drawPrism в библиотеке нет: PR #1278, который его добавлял, закрыт без мержа
		let prism = new IrregularTriangularPrism({
			height: sl(10, 20),
			sideA: sl(10, 20),
			sideB: sl(15, 20),
			sideC: sl(10, 20),
		});
		// Точки сечения 6–9 — середины рёбер 0–2, 1–2, 4–5, 3–5
		prism.verticesOfFigure.push(coordinatesMiddleOfSegment3D(prism.verticesOfFigure[0], prism.verticesOfFigure[2]),
			coordinatesMiddleOfSegment3D(prism.verticesOfFigure[1], prism.verticesOfFigure[2]),
			coordinatesMiddleOfSegment3D(prism.verticesOfFigure[4], prism.verticesOfFigure[5]),
			coordinatesMiddleOfSegment3D(prism.verticesOfFigure[3], prism.verticesOfFigure[5]));

		let camera = {
			x: 0,
			y: 0,
			z: 0,
			scale: 5,

			rotationX: -Math.PI / 2 + Math.PI / 10,
			rotationY: 0,
			rotationZ: -Math.PI / 3,
		};

		let point2DPrism = prism.verticesOfFigure.map((coord3D) => project3DTo2D(coord3D, camera));

		point2DPrism = autoScale(prism.verticesOfFigure, camera, point2DPrism, {
			startX: -180,
			finishX: 160,
			startY: -160,
			finishY: 160,
			maxScale: 100,
		});

		genAssert((point2DPrism[1].x - point2DPrism[6].x).abs() > 20, 'Сечение слилось с ребром');

		let dash = [5, 4];

		// Точки сечения дописаны к граням, на которых лежат: видимость их отрезков считается
		// так же, как у рёбер призмы (нормаль грани facesVisibility берёт по первым трём вершинам)
		let faces = [[0, 1, 2, 6, 7], [3, 4, 5, 8, 9], [0, 1, 4, 3], [1, 2, 5, 4, 7, 8], [2, 0, 3, 5, 6, 9]];
		let visibility = facesVisibility(prism.verticesOfFigure.slice(0, 6), point2DPrism, faces);
		let figureMatrix = dashHiddenEdges(prism.connectionMatrix, faces, visibility, dash);
		// Отрезки сечения: figureMatrix[i][j] — отрезок points[i + 1]–points[j]
		let sectionEdge = (a, b) => isOnVisibleFace(faces, visibility, [a, b]) ? 1 : dash;
		if (!figureMatrix[5]) figureMatrix[5] = [];
		figureMatrix[5][9] = sectionEdge(6, 9);
		if (!figureMatrix[6]) figureMatrix[6] = [];
		figureMatrix[6][6] = sectionEdge(7, 6);
		figureMatrix[6][8] = sectionEdge(7, 8);
		if (!figureMatrix[7]) figureMatrix[7] = [];
		figureMatrix[7][9] = sectionEdge(8, 9);

		let paint1 = function(ctx) {
			ctx.translateToCenter();
			ctx.lineWidth = 2;
			ctx.strokeStyle = om.secondaryBrandColors.iz();
			ctx.drawFigure(point2DPrism, figureMatrix);
		};

		NAtask.setTask({
			text: 'Через среднюю линию основания треугольной ' +
				'призмы проведена плоскость, параллельная боковому ребру. Найдите объём ' + question[0] + ', если объём ' +
				// придаточное «у которой в основании трапеция» обособляется и после: «…трапеция, равен»
				question[1] + ','.esli(question[1] == trapezoid) + ' равен $' + number + '$.',
			answers: answ,
			analys: '',
		});
		NAtask.modifiers.addCanvasIllustration({
			width: 400,
			height: 400,
			paint: paint1,
		});
	});
})();
//27068001
