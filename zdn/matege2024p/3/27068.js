(function() {
	retryWhileError(function() {
		lx_declareClarifiedPhrase('площадь', 'боковой поверхности');
		NAinfo.requireApiVersion(0, 2);

		const key = '27068';
		// Что дано и что найти. Призмы: original — исходная треугольная, cut — отсечённая треугольная,
		// trapezoid — призма, у которой в основании трапеция (вторая часть исходной). Задачи с ней —
		// из шаблона 27068001 (#1284). Её боковую поверхность по боковой поверхности исходной призмы
		// не найти (в неё входит целая сторона основания, а не половина), поэтому с ней — только объём.
		// Вопрос и направление — один список: у независимых списков сочетание «боковая
		// поверхность, призма с трапецией» было бы задачей без ответа
		const tasks = {
			lateralAreaOfCut: { quantity: 'lateralArea', given: 'original', find: 'cut' },
			lateralAreaOfOriginal: { quantity: 'lateralArea', given: 'cut', find: 'original' },
			volumeOfCut: { quantity: 'volume', given: 'original', find: 'cut' },
			volumeOfOriginal: { quantity: 'volume', given: 'cut', find: 'original' },
			volumeOfTrapezoidByOriginal: { quantity: 'volume', given: 'original', find: 'trapezoid' },
			volumeOfTrapezoidByCut: { quantity: 'volume', given: 'cut', find: 'trapezoid' },
			volumeOfOriginalByTrapezoid: { quantity: 'volume', given: 'trapezoid', find: 'original' },
			volumeOfCutByTrapezoid: { quantity: 'volume', given: 'trapezoid', find: 'cut' },
		};
		const taskPreference = Object.keys(tasks);
		let taskName = taskPreference[getSelectedPreferenceFromList(key, taskPreference)];
		let task = tasks[taskName];
		// fipi — формулировки ФИПИ дословно (у каждой из четырёх задач без трапеции своя); у задач
		// с трапецией в банке ФИПИ их нет, и fipi у них — формулировка 27068001 «Найдите объём …,
		// если объём … равен N», того же склада, что у ФИПИ 817F71. template — общая формулировка
		// шаблона: данное во втором предложении, вопрос — в третьем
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
		let question = sklonlxkand({ lateralArea: 'площадь боковой поверхности', volume: 'объём' }[task.quantity]);
		// Боковые поверхности и объёмы призм относятся как веса: основание отсечённой призмы подобно
		// основанию исходной с коэффициентом 1/2, поэтому её боковая поверхность — 1/2 исходной,
		// объём — 1/4, а объём призмы с трапецией — 3/4
		const weight = {
			lateralArea: { original: 2, cut: 1 },
			volume: { original: 4, cut: 1, trapezoid: 3 },
		}[task.quantity];
		// Данное число — от 4 до 100 (у ФИПИ — от 1 до 84: 1 у 817F71, 84 у 6F27B9). Ответ от формы
		// основания не зависит: призма со случайными сторонами — только для рисунка. Данное кратно
		// weight[given] / НОД(weight[given], weight[find]) (1, 2, 3 или 4), и ответ целый, как во всех
		// заданиях ФИПИ (24 → 12, 52 → 13)
		let step = weight[task.given] / weight[task.given].nod(weight[task.find]);
		let number = step * sl(Math.ceil(4 / step), Math.floor(100 / step));
		let answer = number * weight[task.find] / weight[task.given];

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
		let section = 'Через среднюю линию основания треугольной призмы проведена плоскость, параллельная боковому ребру. ';
		// Призмы в родительном падеже: «объём исходной треугольной призмы». Придаточное «у которой
		// в основании трапеция» обособляется и после: «…трапеция, равен»
		let prismName = {
			original: 'исходной треугольной призмы',
			cut: 'отсечённой треугольной призмы',
			trapezoid: 'призмы, у которой в основании трапеция',
		};
		let givenName = prismName[task.given] + ','.esli(task.given === 'trapezoid');
		let text;
		if (wording === 'fipi') {
			text = {
				lateralAreaOfCut: 'Площадь боковой поверхности треугольной призмы равна ' + given + '. Через среднюю линию ' +
					'основания призмы проведена плоскость, параллельная боковому ребру. ' +
					'Найдите площадь боковой поверхности отсечённой треугольной призмы.',
				lateralAreaOfOriginal: section + 'Площадь боковой поверхности отсечённой треугольной призмы равна ' +
					given + '. Найдите площадь боковой поверхности исходной призмы.',
				volumeOfCut: 'Через среднюю линию основания треугольной призмы, объём которой равен ' + given +
					', проведена плоскость, параллельная боковому ребру. Найдите объём отсечённой треугольной призмы.',
				volumeOfOriginal: section + 'Найдите объём этой призмы, если объём отсечённой треугольной призмы равен ' +
					given + '.',
			}[taskName] ||
				section + 'Найдите объём ' + prismName[task.find] + ', если объём ' + givenName + ' равен ' + given + '.';
		} else {
			// «исходной призмы», «отсечённой призмы» — без «треугольной»: её уже назвали в первом предложении
			text = section + question.ie.toZagl() + ' ' + givenName.replace(' треугольной', '') + ' ' +
				selectParticipleGender('равен', question.rod) + ' ' + given + '. Найдите ' + question.ve + ' ' +
				prismName[task.find] + '.';
		}

		if (isRegular) {
			// Слово — при первом упоминании призмы, во всех формулировках оно в первом предложении
			text = text.replace('треугольной призмы', 'правильной треугольной призмы');
		}

		NAtask.setTask({
			preference: [taskPreference, wordingPreference, basePreference],
			text: text,
			answers: answer,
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
// ФИПИ, площадь боковой поверхности отсечённой призмы (preference lateralAreaOfCut, fipi, anyTriangle): 91Be4D 2F9BDB 1F4550
// ФИПИ, площадь боковой поверхности исходной призмы (preference lateralAreaOfOriginal, fipi, anyTriangle): e3e194 5C56EC
// ФИПИ, объём отсечённой призмы (preference volumeOfCut, fipi, anyTriangle): 5C9973 68cAA2 69588c
// ФИПИ, объём исходной призмы (preference volumeOfOriginal, fipi, anyTriangle): 817F71 0762B2 0989E5 843F31
// ФИПИ, объём отсечённой правильной призмы (preference volumeOfCut, fipi, regularTriangle): 6F27B9
// Задачи с призмой, у которой в основании трапеция, — из 27068001 (#1284): в банке ФИПИ их нет
