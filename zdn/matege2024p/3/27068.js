(function() {
	retryWhileError(function() {
		lx_declareClarifiedPhrase('площадь', 'боковой поверхности');
		NAinfo.requireApiVersion(0, 2);

		const key = '27068';
		const preference = ['lateralArea', 'volume'];
		let rand1 = getSelectedPreferenceFromList(key, preference);
		const directionPreference = ['findCutPrism', 'findOriginalPrism'];
		let rand2 = getSelectedPreferenceFromList(key, directionPreference);
		// fipi — формулировки ФИПИ дословно (у каждого сочетания вопроса и направления своя),
		// template — общая формулировка шаблона: данное во втором предложении, вопрос — в третьем
		const wordingPreference = ['fipi', 'template'];
		let wording = wordingPreference[getSelectedPreferenceFromList(key, wordingPreference)];
		// anyTriangle — основание любое (так у всех заданий ФИПИ, кроме одного); regularTriangle —
		// «правильной треугольной призмы», как у 6F27B9, и на рисунке основание — правильный треугольник.
		// Ответ от формы основания не зависит, меняются только слово в условии и рисунок
		const basePreference = ['anyTriangle', 'regularTriangle'];
		let isRegular = basePreference[getSelectedPreferenceFromList(key, basePreference)] === 'regularTriangle';
		let regularSide = sl(10, 20);
		let prism = new IrregularTriangularPrism({
			height: sl(10, 20),
			sideA: isRegular ? regularSide : sl(10, 20),
			sideB: isRegular ? regularSide : sl(15, 20),
			sideC: isRegular ? regularSide : sl(10, 20),
		});
		let question = [
			['площадь боковой поверхности', 0.5],
			['объём', 0.25]
		][rand1];
		let ratio = question.pop();
		question = sklonlxkand(question[0]);
		// Данное число — от 4 до 100 (у ФИПИ — от 1 до 84: 1 у 817F71, 84 у 6F27B9). Ответ от формы
		// основания не зависит: призма со случайными сторонами — только для рисунка. Данное для исходной
		// призмы кратно знаменателю ratio (2 или 4), и ответ целый, как во всех заданиях ФИПИ (24 → 12, 52 → 13)
		let number = sl(4, 100, rand2 ? 1 : 1 / ratio);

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
			// У правильного основания при -π/3 вершина 1 проецируется на середину ребра 0–2,
			// и сечение сливается с ребром; при -2π/5 вид — как на рисунке 6F27B9
			rotationZ: isRegular ? -2 * Math.PI / 5 : -Math.PI / 3,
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

		// Точки сечения 6–9 (середины рёбер) дописаны к граням, на которых лежат: видимость их
		// отрезков считается так же, как у рёбер призмы. Нормаль грани facesVisibility берёт
		// по первым трём вершинам, поэтому дописанные в конец индексы ей не мешают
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

		let given = '$' + number.ts() + '$';
		let text = wording === 'fipi' ? [
			[
				'Площадь боковой поверхности треугольной призмы равна ' + given + '. Через среднюю линию основания призмы ' +
				'проведена плоскость, параллельная боковому ребру. Найдите площадь боковой поверхности отсечённой треугольной призмы.',
				'Через среднюю линию основания треугольной призмы проведена плоскость, параллельная боковому ребру. ' +
				'Площадь боковой поверхности отсечённой треугольной призмы равна ' + given + '. ' +
				'Найдите площадь боковой поверхности исходной призмы.',
			],
			[
				'Через среднюю линию основания треугольной призмы, объём которой равен ' + given + ', проведена плоскость, ' +
				'параллельная боковому ребру. Найдите объём отсечённой треугольной призмы.',
				'Через среднюю линию основания треугольной призмы проведена плоскость, параллельная боковому ребру. ' +
				'Найдите объём этой призмы, если объём отсечённой треугольной призмы равен ' + given + '.',
			],
		][rand1][rand2] :
			'Через среднюю линию основания треугольной призмы проведена плоскость, параллельная боковому ребру. ' +
			question.ie.toZagl() +
			' ' + ['исходной', 'отсечённой'][rand2] + ' призмы ' + selectParticipleGender('равен', question.rod) + ' ' + given +
			'. Найдите ' + question.ve + ' ' + ['отсечённой', 'исходной'][rand2] + ' треугольной призмы.';

		if (isRegular) {
			// Слово — при первом упоминании призмы, во всех формулировках оно в первом предложении
			text = text.replace('треугольной призмы', 'правильной треугольной призмы');
		}

		NAtask.setTask({
			preference: [preference, directionPreference, wordingPreference, basePreference],
			text: text,
			answers: [number * ratio, number / ratio][rand2],
		});
		NAtask.modifiers.addCanvasIllustration({
			width: 400,
			height: 400,
			paint: paint1,
		});
		NAtask.modifiers.allDecimalsToStandard(true);
	}, 1000);
})();
//27068 73157 509838 73111 73113 73115 73117 73119 73121 73123 73125 73127 73129 73131 73133 73135 73137 73139 73141 73143 73145 73147 73149 73151 73153 73155
// ФИПИ, площадь боковой поверхности отсечённой призмы (preference lateralArea, findCutPrism, fipi, anyTriangle): 91Be4D 2F9BDB 1F4550
// ФИПИ, площадь боковой поверхности исходной призмы (preference lateralArea, findOriginalPrism, fipi, anyTriangle): e3e194 5C56EC
// ФИПИ, объём отсечённой призмы (preference volume, findCutPrism, fipi, anyTriangle): 5C9973 68cAA2 69588c
// ФИПИ, объём исходной призмы (preference volume, findOriginalPrism, fipi, anyTriangle): 817F71 0762B2 0989E5 843F31
// ФИПИ, объём отсечённой правильной призмы (preference volume, findCutPrism, fipi, regularTriangle): 6F27B9
