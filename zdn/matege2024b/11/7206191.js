(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);
		// Прямые призмы с ортогональным сечением: геометрия, подписи и ответ
		// строятся из одного списка вершин. Размеры вырезов строго положительны.
		let key = '7206191';
		let preference = ['surface_area', 'volume'];
		let isVolume = getSelectedPreferenceFromList(key, preference) === 1;
		let a = sl(2, 3);
		let b = sl(2, 3);
		let c = sl(2, 3);
		let depth = sl(1, 6);
		let width = a + b + c;
		let low = sl(2, 3);
		let middle = sl(2, 3);
		let high = sl(2, 3);
		let height = low + middle + high;
		// C-образное сечение; ступень; основание с верхним выступом;
		// основание с прямоугольным вырезом в плане; боковой выступ.
		let profiles = [
			[[0, 0], [width, 0], [width, height], [0, height], [0, low + middle], [a, low + middle], [a, low], [0, low]],
			[[0, 0], [width, 0], [width, low], [a, low], [a, height], [0, height]],
			[[0, 0], [width, 0], [width, low], [a + b, low], [a + b, low + middle], [a, low + middle], [a, low], [0, low]],
			[[0, 0], [a, 0], [a, middle], [a + b, middle], [a + b, 0], [width, 0], [width, height], [0, height]],
			[[0, 0], [a, 0], [a, low], [a + b, low], [a + b, low + middle], [a, low + middle], [a, height], [0, height]],
		];
		let preferenceShape = ['c_shaped_section', 'stepped_section', 'top_protrusion', 'rectangular_notch', 'side_protrusion'];
		let selected = getSelectedPreferenceFromList(key, preferenceShape);
		let profile = profiles[selected];
		let boxes = [
			[[a, 0, 0, width, depth, height], [0, 0, 0, a, depth, low], [0, 0, low + middle, a, depth, height]],
			[[0, 0, 0, width, depth, low], [0, 0, low, a, depth, height]],
			[[0, 0, 0, width, depth, low], [a, 0, low, a + b, depth, low + middle]],
			[[0, 0, middle, width, depth, height], [0, 0, 0, a, depth, middle], [a + b, 0, 0, width, depth, middle]],
			[[0, 0, 0, a, depth, height], [a, 0, low, a + b, depth, low + middle]],
		];
		let detail = new RectilinearSolid(boxes[selected]);
		let volume = detail.volume();
		let surfaceArea = detail.surfaceArea();
		let answer = isVolume ? volume : surfaceArea;
		let area = volume / depth;
		let perimeter = (surfaceArea - 2 * area) / depth;
		NAtask.setTask({
			text: 'Деталь имеет форму изображённого на рисунке многогранника (все двугранные углы прямые). ' +
				'Числа на рисунке обозначают длины рёбер в сантиметрах. Найдите ' +
				(isVolume ? 'объём' : 'площадь поверхности') + ' этой детали. Ответ дайте в ' +
				(isVolume ? 'кубических' : 'квадратных') + ' сантиметрах.',
			answers: answer,
			preference: [preference, preferenceShape],
			analys: 'Деталь — прямая призма. Площадь её сечения $S=' + area + '$, периметр сечения $P=' +
				perimeter + '$, длина перпендикулярного сечению ребра $d=' + depth + '$. ' +
				(isVolume ? '$V=Sd=' : '$S_{\\text{пов}}=2S + Pd=') + answer + '$.',
		});
		NAtask.modifiers.addCanvasIllustration({
			width: 540,
			height: 480,
			paint: function (ct) {
				let labelDistance = 14;
				let labels = profile.map(function (p, i) {
					let q = profile[(i + 1) % profile.length];
					return {
						from: [p[0], 0, p[1]],
						to: [q[0], 0, q[1]],
						text: Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]),
						direction: [q[1] - p[1], q[0] - p[0]],
						distance: labelDistance,
					};
				});
				// Подписываем также глубину у верхней правой вершины профиля.
				let corner = profile.reduce((best, p) =>
					p[0] > best[0] || p[0] === best[0] && p[1] > best[1] ? p : best);
				labels.push({ from: [corner[0], 0, corner[1]], to: [corner[0], depth, corner[1]], text: depth, direction: [0, -1], distance: labelDistance });
				ct.drawRectilinearSolid(detail, { labels: labels, font: '18px liberation_sans', padding: 40 });
			},
		});
	}, 1000);
})();
// 40EDBF, EE651B, 02985D, DA70C8, 1B4F93, 0F67EF, 2D7A61, 450281, E6B40B, C15157, 86869F, 6DF52F, 6E952C, 2422CC, 4FA3F3, D9E5CF, 77C1DF, 3AEB5C, 620DBA, 491685, FA53EE
