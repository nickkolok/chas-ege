(function() {
	// Вопрос выбирается до retryWhileError: от него зависит, как выбираются размеры
	// (для площади — паз из списка ниже)
	const preference = ['surfaceArea', 'volume'];
	let rand = getSelectedPreferenceFromList('144526144', preference);
	// Площадь поверхности целая, только если половина разности ширин, глубина паза и наклонная грань
	// паза — пифагорова тройка (с шагом 0,5). При случайных размерах почти всегда выпадал один паз:
	// половина разности 2,5 и глубина 6 — в 243 задачах из 300. Поэтому для площади паз выбирается
	// из списка: [половина разности ширин, глубина паза]. Шестой такой паз, [7.5, 10], требует ширин
	// 20 и 5, и с ним не проходит ни одна из 1000 попыток (проверки чертежа ниже)
	let groove = rand ? null : [[2.5, 6], [4.5, 6], [6, 8], [3.5, 12], [5, 12]].iz();
	retryWhileError(function() {
		NAinfo.requireApiVersion(0, 2);

		let stroke = [4, 2];

		let matrixConnections = {
			0: [1, [3, stroke], 5],
			2: [1, [3, stroke], 7],
			4: [[3, stroke], 5, [11, stroke]],
			6: [1, 7, 9],
			8: [5, [11, stroke], 13],
			10: [[7, stroke], [9, stroke], [15, stroke]],
			12: [[11, stroke], 13, 15],
			14: [9, 13, 15],
		};

		// Ограничения размеров — общие для площади и объёма
		const minBottom = 4; // запас под пазом: паз не глубже par1.height − minBottom
		const minTopWidth = 5; // ширина верхней части
		// Для площади нижний параллелепипед — с запасом под выбранный паз
		let par1 = new Parallelepiped({
			depth: sl(10, 20),
			height: groove ? sl(Math.max(10, groove[1] + minBottom), 20) : sl(10, 20),
			width: groove ? sl(Math.max(10, 2 * groove[0] + minTopWidth), 20) : sl(10, 20),
		});

		let par2 = new Parallelepiped({
			depth: par1.depth,
			height: groove ? groove[1] : sl(5, par1.height - minBottom),
			width: groove ? par1.width - 2 * groove[0] : sl(minTopWidth, par1.width - 5),
		});

		let deltaWidth = par1.width - par2.width;
		let diagonal = (0.25 * deltaWidth.pow(2) + par2.height.pow(2)).sqrt();

		let vertex3D = par1.verticesOfFigure.concat(par2.verticesOfFigure.map((elem) => shiftCoordinate3D(elem, {
			x: 0,
			y: 0,
			z: -0.5 * (par1.height - par2.height),
		})));

		let camera = {
			x: 0,
			y: 0,
			z: 0,
			scale: 1,

			rotationX: -Math.PI / 2 + Math.PI / 14,
			rotationY: 0,
			rotationZ: Math.PI / sl(12, 14),
		};

		let point2D = vertex3D.map((coord3D) => project3DTo2D(coord3D, camera));

		point2D = autoScale(vertex3D, camera, point2D, {
			startX: -180,
			finishX: 160,
			startY: -160,
			finishY: 160,
			maxScale: 100,
		});
		genAssert((point2D[4].x - point2D[8].x).abs() > 20);
		genAssert((point2D[4].y - point2D[13].y).abs() > 50);
		genAssert((point2D[12].x - point2D[14].x).abs() > 40);
		genAssert([point2D[0], point2D[3], point2D[8]].mt_is3ug(), 'Точки лежат на одной прямой');

		let paint1 = function(ctx) {
			ctx.translateToCenter();
			ctx.lineWidth = 2;
			ctx.strokeStyle = om.secondaryBrandColors.iz();
			ctx.drawFigureVer2(point2D, matrixConnections);

			let point;
			if (point2D[6].x < point2D[15].x)
				point = [point2D[10], point2D[15], point2D[6], point2D[7]].mt_coordinatesOfIntersectionOfTwoSegments();
			else
				point = [point2D[10], point2D[15], point2D[6], point2D[9]].mt_coordinatesOfIntersectionOfTwoSegments();
			ctx.drawLine(point2D[15].x, point2D[15].y, point.x, point.y);

			point = [point2D[12], point2D[13], point2D[4], point2D[11]].mt_coordinatesOfIntersectionOfTwoSegments();
			ctx.drawLine(point2D[4].x, point2D[4].y, point.x, point.y);

			ctx.font = '20px liberation_sans';
			ctx.signSegmentOnSide(point2D[2].x, point2D[2].y, point2D[7].x, point2D[7].y, par1.height, 10, 20, 1);
			ctx.signSegmentOnSide(point2D[9].x, point2D[9].y, point2D[14].x, point2D[14].y, par2.height, 24, 20, -1);
			ctx.signSegmentOnSide(point2D[12].x, point2D[12].y, point2D[15].x, point2D[15].y, par2.width, 10, 20, -1);
			ctx.signSegmentOnSide(point2D[0].x, point2D[0].y, point2D[1].x, point2D[1].y, par1.width, 18, 20, 1);
			ctx.signSegmentOnSide(point2D[1].x, point2D[1].y, point2D[2].x, point2D[2].y, par1.depth, 18, 20, 1);
		};

		let answer = [par1.surfaceArea - deltaWidth * (par2.height + par2.depth) + 2 * par2.height * par2.depth + 2 *
			diagonal * par2.depth,
			par1.volume - par2.height * deltaWidth * par2.depth / 2
		][rand];
		// В площадь диагональ наклонной грани входит слагаемым: если она иррациональна, ответ
		// не исправить ни умножением, ни делением на корень. Паз для площади — из списка
		// пифагоровых троек выше, и проверка проходит всегда; она — на случай правки списка
		genAssertZ1000(answer, 'Площадь поверхности с иррациональной диагональю наклонной грани');

		NAtask.setTask({
			// Ширина каждого выреза на рисунке не подписана: она равна половине разности ширин
			// (deltaWidth / 2), только если вырезы одинаковые. Иначе площадь поверхности не определена:
			// в неё входят две наклонные грани, а их ширина зависит от того, как разность делится.
			// Форма выреза по рисунку тоже не определена: подписанная высота выреза — его стенка,
			// только если стенка вертикальна, то есть в сечении вырез — прямоугольный треугольник
			// с вертикальным катетом (второй катет лежит в верхней грани)
			text: 'Найдите ' + ['площадь поверхности', 'объём'][rand] + ' многогранника, изображённого на рисунке ' +
				'(оба выреза одинаковые, в сечении каждый — прямоугольный треугольник с вертикальным катетом).',
			answers: answer,
			preference: [preference],
			authors: ['Суматохина Александра'],
		});
		NAtask.modifiers.addCanvasIllustration({
			width: 400,
			height: 400,
			paint: paint1,
		});
	}, 1000);

})();
//144526144
