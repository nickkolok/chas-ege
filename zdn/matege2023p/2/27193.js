(function() {
	// Размеры — от 1 до 8: на рисунках группы ФИПИ числа от 1 до 7, а у трёх заданий с такой
	// деталью (77C1DF, 3AEB5C, FA53EE) ответы 42, 50 и 60; при размерах до 20 — до 14080.
	// Верхний параллелепипед уже нижнего, наибольший размер не больше чем в 5 раз больше
	// наименьшего (иначе деталь — тонкая пластина или длинный брус). Поэтому сначала нижняя
	// граница low, а размеры — от low до 5·low (не больше maxSize): отношение не больше 5
	// по построению, и единица выпадает, а не отсеивается проверками. low выбирается
	// до retryWhileError: проверки чертежа чаще проходят узкие диапазоны, и при повторе вместе
	// с размерами малые low почти не выпадали бы. Верхний — не шире 0,8 нижнего: при близких
	// ширинах деталь на рисунке — брусок с трещиной, а не ступенька (у ФИПИ отношение
	// не больше 1/2). low не больше 6: нижнему нужна ширина от low / 0,8 (до 7,5), а она не больше maxSize
	let maxSize = 8;
	let low = sl(1, 6);
	let high = Math.min(maxSize, 5 * low);
	// Верхний параллелепипед не шире этой доли нижнего; от неё же — нижняя граница ширины нижнего
	let topWidthShare = 0.8;
	retryWhileError(function() {
		NAinfo.requireApiVersion(0, 2);

		let stroke = [4, 5];

		let matrixConnections = {
			0: [1, [3, stroke], 5],
			2: [1, [3, stroke], 7],
			4: [
				[3, stroke],
				[5, stroke],
				[11, stroke]
			],
			6: [1, 7, 9],
			8: [5, [11, stroke], 13],
			10: [7, 9, 15],
			12: [
				[11, stroke], 13, 15
			],
			14: [9, 13, 15],
		};

		let par1 = new Parallelepiped({
			depth: sl(low, high),
			height: sl(low, high),
			width: sl(Math.ceil(low / topWidthShare), high),
		});

		let par2 = new Parallelepiped({
			depth: par1.depth,
			height: sl(low, high),
			width: sl(low, Math.floor(topWidthShare * par1.width)),
		});

		let vertex3D = par1.verticesOfFigure.concat(par2.verticesOfFigure.map((elem) => shiftCoordinate3D(elem, {
			x: 0,
			y: 0,
			z: -0.5 * (par1.height + par2.height),
		}))).map((elem) => shiftCoordinate3D(elem, {
			x: 0,
			y: 0,
			z: 0.5 * par2.height,
		}));

		let camera = {
			x: 0,
			y: 0,
			z: 0,
			scale: 1,

			rotationX: -Math.PI / 2 + Math.PI / 14,
			rotationY: 0,
			rotationZ: Math.PI / sl(10, 14),
		};

		let point2D = autoScale(vertex3D, camera, vertex3D.map((coord3D) => project3DTo2D(coord3D, camera)), {
			startX: -180,
			finishX: 160,
			startY: -160,
			finishY: 160,
			maxScale: 100,
		});

		genAssert((point2D[4].x - point2D[8].x).abs() > 20);
		genAssert((point2D[4].y - point2D[13].y).abs() > 50);
		genAssert((point2D[12].x - point2D[14].x).abs() > 40);

		let key = '27193';
		// Вопрос и формулировка — одним списком: только сочетания из Открытого банка
		// (27193, «Найдите … многогранника») и ФИПИ (ЕГЭ-база, задание 11, «Деталь имеет форму…»).
		// У ФИПИ такая деталь — верхний параллелепипед уже нижнего и во всю его глубину — есть
		// только в группе про площадь поверхности: «…длины рёбер (в сантиметрах)» (77C1DF, 3AEB5C)
		// и «…длины рёбер в сантиметрах» (FA53EE); в группе про объём такой фигуры нет.
		// Метки preference — идентификаторы, вопрос и формулировка — по метке из variants
		let variants = {
			surfaceAreaPolyhedron: ['площадь поверхности', 'многогранник'],
			volumePolyhedron: ['объём', 'многогранник'],
			surfaceAreaDetailCmInBrackets: ['площадь поверхности', 'деталь, в скобках'],
			surfaceAreaDetail: ['площадь поверхности', 'деталь'],
		};
		let preferenceVariant = Object.keys(variants);
		let [question, wording] = variants[preferenceVariant[getSelectedPreferenceFromList(key, preferenceVariant)]];
		let isVolume = question === 'объём';

		let paint1 = function(ctx) {
			ctx.translateToCenter();
			ctx.lineWidth = 2;
			ctx.strokeStyle = om.secondaryBrandColors.iz();
			ctx.drawFigureVer2(point2D, matrixConnections);

			if (point2D[4].x > point2D[8].x) {
				let point = [point2D[4], point2D[5], point2D[8], point2D[13]].mt_coordinatesOfIntersectionOfTwoSegments();
				ctx.drawLine(point2D[5].x, point2D[5].y, point.x, point.y);
			} else {
				ctx.drawLine(point2D[4].x, point2D[4].y, point2D[5].x, point2D[5].y);
				let point = [point2D[4], point2D[11], point2D[8], point2D[13]].mt_coordinatesOfIntersectionOfTwoSegments();
				ctx.drawLine(point2D[4].x, point2D[4].y, point.x, point.y);
			}

			ctx.font = '20px liberation_sans';
			ctx.signSegmentOnSide(point2D[2].x, point2D[2].y, point2D[7].x, point2D[7].y, par1.height, 10, 20, 1);
			ctx.signSegmentOnSide(point2D[10].x, point2D[10].y, point2D[15].x, point2D[15].y, par2.height, 10, 20, 1);
			ctx.signSegmentOnSide(point2D[12].x, point2D[12].y, point2D[15].x, point2D[15].y, par2.width, 10, 20, -1);
			ctx.signSegmentOnSide(point2D[0].x, point2D[0].y, point2D[1].x, point2D[1].y, par1.width, 18, 20, 1);
			ctx.signSegmentOnSide(point2D[1].x, point2D[1].y, point2D[2].x, point2D[2].y, par1.depth, 18, 20, 1);
		};
		let text = wording === 'многогранник' ?
			'Найдите ' + question + ' многогранника, изображённого на рисунке (все двугранные углы прямые).' :
			'Деталь имеет форму изображённого на рисунке многогранника (все двугранные углы прямые). ' +
			'Числа на рисунке обозначают длины рёбер ' +
			(wording === 'деталь, в скобках' ? '(в сантиметрах)' : 'в сантиметрах') + '. ' +
			'Найдите ' + question + ' этой детали. Ответ дайте в квадратных сантиметрах.';

		NAtask.setTask({
			text: text,
			answers: isVolume ? par1.volume + par2.volume : par1.surfaceArea + par2.surfaceArea - 2 * par2.baseArea,
			preference: [preferenceVariant],
		});
		NAtask.modifiers.addCanvasIllustration({
			width: 400,
			height: 400,
			paint: paint1,
		});
	},
	1000);

})();
//27193 25671 25673 25675 25677 25679
// ФИПИ, деталь, «(в сантиметрах)» (preference surfaceAreaDetailCmInBrackets): 77C1DF 3AEB5C
// ФИПИ, деталь, «в сантиметрах» (preference surfaceAreaDetail): FA53EE
// Остальные задания групп ФИПИ «деталь с прямыми двугранными углами» (ЕГЭ-база, задание 11) —
// другие фигуры (С- и П-образные, с вырезом, ступенькой и т. п.): шаблон их не выдаёт

