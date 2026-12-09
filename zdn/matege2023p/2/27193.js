(function() {
	// Деталь — прямоугольный параллелепипед с выступом или вырезом во всю глубину, ширину или высоту:
	// так устроены все 10 заданий группы ФИПИ про площадь поверхности (ЕГЭ-база, задание 11):
	// - выступ сверху (77C1DF, 3AEB5C, FA53EE) — на нижнем параллелепипеде верхний, уже его;
	// - выступ сбоку (620DBA, 491685) — то же, повёрнутое: к высокому параллелепипеду справа
	//   приставлен ниже его;
	// - вырез спереди во всю высоту (6E952C, 2422CC) — П-образная деталь;
	// - паз спереди во всю ширину (6DF52F, 4FA3F3, D9E5CF) — С-образная деталь.
	// Подписаны те же рёбра, что у ФИПИ: их хватает и для площади, и для объёма. Расстояния
	// от выступа или выреза до краёв не подписаны и в ответ не входят.
	//
	// Размеры — от 1 до 8: на рисунках группы ФИПИ числа от 1 до 7. Наибольший размер не больше
	// чем в 7 раз больше наименьшего: у ФИПИ 4FA3F3 рёбра 1 и 7, у 6E952C — 1 и 6; при большем
	// отношении деталь — тонкая пластина или длинный брус. Поэтому сначала нижняя граница low,
	// а размеры — от low до 7·low (не больше maxSize): отношение не больше 7 по построению,
	// и единица выпадает, а не отсеивается проверками. low выбирается до retryWhileError: проверки
	// чертежа чаще проходят узкие диапазоны, и при повторе вместе с размерами малые low почти
	// не выпадали бы. Выступ не шире 0,8 параллелепипеда, к которому приставлен: при близких
	// ширинах деталь на рисунке — брусок с трещиной, а не ступенька (у ФИПИ отношение не больше 1/2).
	// У выреза и паза с каждой стороны остаётся не меньше 1. low не больше 5: при low = 6
	// (размеры 6–8) вырез и паз — почти во всю деталь, со стенками по 1, и все такие детали
	// на рисунке — одинаковые каркасы из тонких планок; у ФИПИ таких нет
	let maxSize = 8;
	let low = sl(1, 5);
	let high = Math.min(maxSize, 7 * low);
	// Выступ не шире этой доли параллелепипеда; от неё же — нижняя граница ширины параллелепипеда
	let topWidthShare = 0.8;
	retryWhileError(function() {
		NAinfo.requireApiVersion(0, 2);

		let key = '27193';
		// Вопрос и формулировка — одним списком: только сочетания из Открытого банка
		// (27193, «Найдите … многогранника») и ФИПИ (ЕГЭ-база, задание 11, «Деталь имеет форму…»).
		// У ФИПИ в группе про площадь поверхности три формулировки: «Числа … длины рёбер
		// (в сантиметрах)» (77C1DF, 3AEB5C, 6DF52F), «Числа … длины рёбер в сантиметрах»
		// (FA53EE, 6E952C, 2422CC) и «Цифры … длины рёбер в сантиметрах» (4FA3F3, 620DBA, D9E5CF,
		// 491685). Про объём у ФИПИ своя группа и свой прототип (27210), здесь объём — только
		// как в Открытом банке. Метки preference — идентификаторы, вопрос и формулировка — по метке
		let variants = {
			surfaceAreaPolyhedron: ['площадь поверхности', 'многогранник'],
			volumePolyhedron: ['объём', 'многогранник'],
			surfaceAreaDetailCmInBrackets: ['площадь поверхности', 'деталь, в скобках'],
			surfaceAreaDetail: ['площадь поверхности', 'деталь'],
			surfaceAreaDetailDigits: ['площадь поверхности', 'деталь, цифры'],
		};
		let preferenceVariant = Object.keys(variants);
		let [question, wording] = variants[preferenceVariant[getSelectedPreferenceFromList(key, preferenceVariant)]];
		let isVolume = question === 'объём';

		let preferenceShape = ['topBox', 'sideBox', 'frontNotch', 'frontSlot'];
		let shape = preferenceShape[getSelectedPreferenceFromList(key, preferenceShape)];

		// Оси — как у RectilinearSolid: x вправо, y вглубь рисунка, z вверх.
		// У подписи несколько мест: ребро и сторона от него (direction; без неё — снаружи от центра
		// рисунка). Первое место — как у ФИПИ, остальные — если там подпись мешает (см. ниже)
		let at = (from, to, directions) => (directions || [undefined]).map((direction) => ({ from, to, direction }));
		let left = [-1, 0];
		let right = [1, 0];
		let up = [0, -1];
		let down = [0, 1];
		let boxes;
		let labels;
		if (shape === 'topBox') {
			// Нижний параллелепипед width × depth × height, на нём посередине верхний
			// topWidth × depth × topHeight
			let width = sl(Math.ceil(low / topWidthShare), high);
			let depth = sl(low, high);
			let height = sl(low, high);
			let topWidth = sl(low, Math.floor(topWidthShare * width));
			let topHeight = sl(low, high);
			let x = (width - topWidth) / 2;
			let top = height + topHeight;
			boxes = [
				[0, 0, 0, width, depth, height],
				[x, 0, height, x + topWidth, depth, top],
			];
			labels = [
				{ text: width, places: at([0, 0, 0], [width, 0, 0]) },
				{ text: depth, places: at([width, 0, 0], [width, depth, 0]) },
				{ text: height, places: at([width, depth, 0], [width, depth, height], [right]).concat(
					at([0, 0, 0], [0, 0, height], [left])) },
				{ text: topWidth, places: at([x, depth, top], [x + topWidth, depth, top], [up]) },
				{ text: topHeight, places: at([x + topWidth, depth, height], [x + topWidth, depth, top], [right]).concat(
					at([x, 0, height], [x, 0, top], [left])) },
			];
		} else if (shape === 'sideBox') {
			// Параллелепипед width × depth × height, к нему справа посередине высоты приставлен
			// sideWidth × depth × sideHeight
			let height = sl(Math.ceil(low / topWidthShare), high);
			let width = sl(low, high);
			let depth = sl(low, high);
			let sideWidth = sl(low, high);
			let sideHeight = sl(low, Math.floor(topWidthShare * height));
			let z = (height - sideHeight) / 2;
			let side = width + sideWidth;
			boxes = [
				[0, 0, 0, width, depth, height],
				[width, 0, z, side, depth, z + sideHeight],
			];
			labels = [
				{ text: height, places: at([0, 0, 0], [0, 0, height], [left]) },
				{ text: depth, places: at([0, 0, height], [0, depth, height]) },
				{ text: width, places: at([0, depth, height], [width, depth, height], [up]) },
				{ text: sideWidth, places: at([width, depth, z + sideHeight], [side, depth, z + sideHeight], [up]).concat(
					at([width, 0, z], [side, 0, z], [down])) },
				{ text: sideHeight, places: at([side, depth, z], [side, depth, z + sideHeight], [right]).concat(
					at([side, 0, z], [side, 0, z + sideHeight], [left])) },
			];
		} else if (shape === 'frontNotch') {
			// Параллелепипед width × depth × height, спереди посередине вырез notchWidth × notchDepth
			// во всю высоту
			let width = sl(low + 2, high);
			let depth = sl(low + 1, high);
			let height = sl(low, high);
			let notchWidth = sl(low, width - 2);
			let notchDepth = sl(low, depth - 1);
			let x = (width - notchWidth) / 2;
			let x2 = x + notchWidth;
			boxes = [
				[0, 0, 0, x, depth, height],
				[x2, 0, 0, width, depth, height],
				[x, notchDepth, 0, x2, depth, height],
			];
			labels = [
				{ text: height, places: at([0, 0, 0], [0, 0, height], [left]) },
				{ text: depth, places: at([0, 0, height], [0, depth, height]) },
				{ text: width, places: at([0, depth, height], [width, depth, height], [up]) },
				{ text: notchWidth, places: at([x, notchDepth, height], [x2, notchDepth, height], [up, down]) },
				{ text: notchDepth, places: at([x, 0, 0], [x, notchDepth, 0], [right, down]).concat(
					at([x, 0, height], [x, notchDepth, height], [left, up]),
					at([x2, 0, height], [x2, notchDepth, height], [right])) },
			];
		} else {
			// Параллелепипед width × depth × height, спереди паз глубины slotDepth и высоты slotHeight
			// во всю ширину, на высоте z от основания
			let width = sl(low, high);
			let depth = sl(low + 1, high);
			let height = sl(low + 2, high);
			let slotHeight = sl(low, height - 2);
			let slotDepth = sl(low, depth - 1);
			let z = sl(1, height - slotHeight - 1);
			let z2 = z + slotHeight;
			boxes = [
				[0, 0, 0, width, depth, z],
				[0, 0, z2, width, depth, height],
				[0, slotDepth, z, width, depth, z2],
			];
			labels = [
				{ text: depth, places: at([0, 0, height], [0, depth, height]) },
				{ text: width, places: at([0, depth, height], [width, depth, height], [up]) },
				{ text: height, places: at([width, depth, 0], [width, depth, height], [right]) },
				{ text: slotHeight, places: at([width, slotDepth, z], [width, slotDepth, z2], [right, left]) },
				{ text: slotDepth, places: at([0, 0, z], [0, slotDepth, z], [left, up]).concat(
					at([width, 0, z], [width, slotDepth, z], [right, up])) },
			];
		}
		let detail = new RectilinearSolid(boxes);

		// Каждой подписи — первое место, где она не лежит на ребре (в том числе штриховом:
		// центр подписи не ближе 8 пикселей к ребру: цифра шрифта 20px — примерно 11 × 14) и не слипается
		// с уже поставленными (центры не ближе 24 пикселей).
		// Нет такого места — размеры другие. Положение подписи — как у drawRectilinearSolid:
		// рисунок вписан в 300 × 300 с отступом 30, не крупнее 40 пикселей на единицу; подпись —
		// в 14 пикселях от середины ребра, в сторону direction или наружу от центра рисунка
		let projection = rectilinearSolidProjection();
		let corners = [];
		boxes.forEach(function(b) {
			[0, 3].forEach(function(i) {
				[1, 4].forEach(function(j) {
					[2, 5].forEach(function(k) {
						corners.push(projection.project([b[i], b[j], b[k]]));
					});
				});
			});
		});
		let xs = corners.map((c) => c[0]);
		let ys = corners.map((c) => c[1]);
		let scale = Math.min(240 / (xs.maxE() - xs.minE()), 240 / (ys.maxE() - ys.minE()), 40);
		let toCanvas = function(p) {
			let q = projection.project(p);
			return { x: scale * q[0], y: scale * q[1] };
		};
		let center = { x: scale * (xs.minE() + xs.maxE()) / 2, y: scale * (ys.minE() + ys.maxE()) / 2 };
		let detailEdges = detail.edges().map((edge) => [toCanvas(edge[0]), toCanvas(edge[1])]);
		let distanceToEdge = function(p, edge) {
			let dx = edge[1].x - edge[0].x;
			let dy = edge[1].y - edge[0].y;
			let t = Math.max(0, Math.min(1, ((p.x - edge[0].x) * dx + (p.y - edge[0].y) * dy) / (dx * dx + dy * dy)));
			return Math.hypot(p.x - edge[0].x - t * dx, p.y - edge[0].y - t * dy);
		};
		let placed = [];
		labels = labels.map(function(label) {
			let place = label.places.find(function(place) {
				let a = toCanvas(place.from);
				let b = toCanvas(place.to);
				let middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
				let p = place.direction ?
					labelPositionAwayFrom(middle, { x: middle.x - place.direction[0], y: middle.y - place.direction[1] }, 14) :
					labelPositionOutsideSegment(middle, a, b, center, 14);
				if (detailEdges.some((edge) => distanceToEdge(p, edge) < 8) ||
					placed.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 24)) {
					return false;
				}
				placed.push(p);
				return true;
			});
			genAssert(place, 'подписи ' + label.text + ' некуда встать');
			return { from: place.from, to: place.to, direction: place.direction, text: label.text };
		});

		let paint1 = function(ct) {
			ct.drawRectilinearSolid(detail, {
				labels: labels,
			});
		};
		let text = wording === 'многогранник' ?
			'Найдите ' + question + ' многогранника, изображённого на рисунке (все двугранные углы прямые).' :
			'Деталь имеет форму изображённого на рисунке многогранника (все двугранные углы прямые). ' +
			(wording === 'деталь, цифры' ? 'Цифры' : 'Числа') + ' на рисунке обозначают длины рёбер ' +
			(wording === 'деталь, в скобках' ? '(в сантиметрах)' : 'в сантиметрах') + '. ' +
			'Найдите ' + question + ' этой детали. Ответ дайте в квадратных сантиметрах.';

		NAtask.setTask({
			text: text,
			answers: isVolume ? detail.volume() : detail.surfaceArea(),
			preference: [preferenceVariant, preferenceShape],
		});
		NAtask.modifiers.addCanvasIllustration({
			width: 300,
			height: 300,
			paint: paint1,
		});
	},
	1000);

})();
//27193 25671 25673 25675 25677 25679
// ФИПИ, деталь, «(в сантиметрах)» (preference surfaceAreaDetailCmInBrackets): 77C1DF 3AEB5C (topBox) 6DF52F (frontSlot)
// ФИПИ, деталь, «в сантиметрах» (preference surfaceAreaDetail): FA53EE (topBox) 6E952C 2422CC (frontNotch)
// ФИПИ, деталь, «Цифры … в сантиметрах» (preference surfaceAreaDetailDigits): 620DBA 491685 (sideBox) 4FA3F3 D9E5CF (frontSlot)
