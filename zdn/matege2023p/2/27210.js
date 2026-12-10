(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let key = '27210';
		// Вопрос и формулировка — одним списком: только сочетания, которые есть у ФИПИ
		// (ЕГЭ-база, задание 11, «Деталь имеет форму…») или в Открытом банке (27210 — объём,
		// 25881 — площадь поверхности, «Найдите … многогранника»).
		// У ФИПИ про объём вторая фраза одна: «Числа на рисунке обозначают длины рёбер
		// в сантиметрах» (ФИПИ 40EDBF, все 10 заданий группы). Про площадь поверхности — три:
		// так же (ФИПИ 6E952C), «…длины рёбер (в сантиметрах)» (ФИПИ 6DF52F) и «Цифры на рисунке…»
		// (ФИПИ 4FA3F3). Оттуда взята только формулировка: фигуры у этих заданий про площадь
		// другие (П- и С-образные), ступеньки среди них нет.
		// Метки preference — идентификаторы (как в 27193). Признаки варианта — по метке:
		// isVolume — вопрос про объём (иначе про площадь поверхности), isDetail — «Деталь имеет форму…»
		// (иначе «Найдите … многогранника»), digits — «Цифры на рисунке…», cmInBrackets — «(в сантиметрах)»
		let variants = {
			volumePolyhedron: {isVolume: true, isDetail: false},
			volumeDetail: {isVolume: true, isDetail: true},
			surfaceAreaPolyhedron: {isVolume: false, isDetail: false},
			surfaceAreaDetail: {isVolume: false, isDetail: true},
			surfaceAreaDetailCmInBrackets: {isVolume: false, isDetail: true, cmInBrackets: true},
			surfaceAreaDetailDigits: {isVolume: false, isDetail: true, digits: true},
		};
		let preferenceVariant = Object.keys(variants);
		let variant = variants[preferenceVariant[getSelectedPreferenceFromList(key, preferenceVariant)]];
		let isVolume = variant.isVolume;
		let isDetail = variant.isDetail;
		let question = isVolume ? 'объём' : 'площадь поверхности';

		// Нижний параллелепипед a × d × (H − c), на нём в заднем левом углу
		// верхний параллелепипед w × e × c; H — общая высота.
		// При w = a верхний — во всю ширину нижнего, ступенька как у ФИПИ (40EDBF, C15157, DA70C8)
		let a = sl(3, 7);
		let d = sl(3, 7);
		let w = sl(2, a);
		let e = sl(2, d - 1);
		let c = sl(2, 6);
		let H = c + sl(1, 4);
		// Координаты ступеньки: они же — концы подписываемых рёбер
		let yStep = d - e;
		let zStep = H - c;
		// Проекция та же, что у drawRectilinearSolid: глубина рисуется под углом depthAngle
		// с сокращением depthScale, поэтому заднее ребро сдвинуто вправо на kx·e и вверх на kz·e
		// относительно переднего ребра верхнего параллелепипеда
		let projection = rectilinearSolidProjection();
		// Полная высота H подписана у заднего пунктирного ребра, как в прототипе.
		// Это ребро должно лежать внутри передней грани верхнего параллелепипеда
		// с запасом на подпись: иначе H читается как длина его правого ребра (а это c)
		genAssert(w - projection.kx * e >= 1.1, 'подпись высоты у правого ребра верхнего параллелепипеда');
		// Середина заднего ребра (там подпись H) должна быть внутри передней грани
		// верхнего параллелепипеда, а не на шве с нижним: иначе H читается как длина
		// передней кромки нижнего параллелепипеда
		genAssert(H / 2 + projection.kz * e - zStep >= 0.5, 'подпись высоты на шве параллелепипедов');
		// и ниже верхнего ребра этой грани: иначе H читается как длина этого ребра (а это w)
		genAssert(H / 2 - projection.kz * e >= 0.5, 'подпись высоты на верхнем ребре верхнего параллелепипеда');

		let polyhedron = new RectilinearSolid([
			[0, 0, 0, a, d, zStep],
			[0, yStep, zStep, w, d, H],
		]);

		let paint1 = function (ct) {
			ct.drawRectilinearSolid(polyhedron, {
				depthScale: projection.depthScale,
				depthAngle: projection.depthAngle,
				labels: [
					{ from: [0, yStep, H], to: [0, d, H], text: e },
					{ from: [0, d, H], to: [w, d, H], text: w },
					{ from: [0, yStep, zStep], to: [0, yStep, H], text: c },
					{ from: [0, d, 0], to: [0, d, H], text: H, direction: [1, 0] },
					{ from: [0, 0, 0], to: [a, 0, 0], text: a },
					{ from: [a, 0, 0], to: [a, d, 0], text: d },
				],
			});
		};

		let answer = isVolume ? polyhedron.volume() : polyhedron.surfaceArea();

		// Решение: многогранник — нижний параллелепипед a × d × (H − c) и верхний w × e × c
		let analys = 'Многогранник составлен из двух прямоугольных параллелепипедов: ' +
			'нижнего с рёбрами $' + a + '$, $' + d + '$ и $' + H + '-' + c + '=' + zStep + '$ ' +
			'и верхнего с рёбрами $' + w + '$, $' + e + '$ и $' + c + '$. ';
		let lower = new Parallelepiped({width: a, depth: d, height: zStep});
		let upper = new Parallelepiped({width: w, depth: e, height: c});
		let lowerVolume = lower.volume;
		let upperVolume = upper.volume;
		let lowerArea = lower.surfaceArea;
		let upperArea = upper.surfaceArea;
		let contactArea = 2 * w * e;
		if (isVolume) {
			genAssert(lowerVolume + upperVolume === answer, 'решение расходится с ответом');
			analys += 'Объём многогранника равен сумме их объёмов: ' +
				'$' + a + '\\cdot' + d + '\\cdot' + zStep + '+' + w + '\\cdot' + e + '\\cdot' + c + '=' +
				lowerVolume + '+' + upperVolume + '=' + answer + '$' + (isDetail ? ' см$^3$' : '') + '.';
		} else {
			genAssert(lowerArea + upperArea - contactArea === answer, 'решение расходится с ответом');
			analys += 'Площадь поверхности многогранника равна сумме площадей поверхностей параллелепипедов ' +
				'без двух прямоугольников $' + w + '\\times' + e + '$, которыми они соприкасаются: ' +
				'$2\\cdot(' + a + '\\cdot' + d + '+' + a + '\\cdot' + zStep + '+' + d + '\\cdot' + zStep + ')+' +
				'2\\cdot(' + w + '\\cdot' + e + '+' + w + '\\cdot' + c + '+' + e + '\\cdot' + c + ')-' +
				'2\\cdot' + w + '\\cdot' + e + '=' +
				lowerArea + '+' + upperArea + '-' + contactArea + '=' + answer + '$' + (isDetail ? ' см$^2$' : '') + '.';
		}

		let text = isDetail ?
			'Деталь имеет форму изображённого на рисунке многогранника (все двугранные углы прямые). ' +
			(variant.digits ? 'Цифры' : 'Числа') + ' на рисунке обозначают длины рёбер ' +
			(variant.cmInBrackets ? '(в сантиметрах)' : 'в сантиметрах') + '. ' +
			'Найдите ' + question + ' этой детали. ' +
			'Ответ дайте в ' + (isVolume ? 'кубических' : 'квадратных') + ' сантиметрах.' :
			'Найдите ' + question + ' многогранника, изображённого на рисунке (все двугранные углы прямые).';

		NAtask.setTask({
			text: text,
			answers: answer,
			analys: analys,
			preference: [preferenceVariant],
		});

		NAtask.modifiers.addCanvasIllustration({
			width: 300,
			height: 300,
			paint: paint1,
		});
	}, 1000);
})();
// 27210 25871 25875 25873 25877 25879 (объём)
// 25881 25883 25885 25887 25889 (площадь поверхности)
// https://math-ege.sdamgia.ru/problem?id=27210
// По мотивам ФИПИ 40EDBF C15157 DA70C8: та же деталь-ступенька, но у ФИПИ полная высота подписана
// у правого ребра, а у C15157 и DA70C8 ещё и одно из рёбер верхнего параллелепипеда равно 1 —
// таких данных шаблон не выдаёт; данные 40EDBF (a = d = w = 3, e = c = 2, H = 4) выдаёт.
// У ФИПИ 02985D, 2D7A61 и 450281 — та же Г-образная ступенька, но повёрнутая: высокая часть
// слева, низкая справа, ступень идёт по ширине, а не вглубь, как здесь; такого
// расположения шаблон не рисует
