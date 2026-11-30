(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let key = '24636';
		let preference = ['resultantForce', 'velocity'];
		let rand = getSelectedPreferenceFromList(key, preference);

		let Ax = sl(-80, 80, 1);
		genAssert(Math.abs(Ax) >= 35, "Точка A не должна быть слишком близко к вершине траектории, чтобы касательный и горизонтальный векторы не сливались");
		
		let k = 0.01;
		let trajectory = x => 90 - k * x * x;
		let slopeAt = x => -2 * k * x; // производная траектории: наклон касательной
		let Ay = trajectory(Ax);

		// Номера векторов на рисунке перемешаны: вниз, вверх, по горизонтали, по касательной
		let [nDown, nUp, nHorizontal, nTangent] = [1, 2, 3, 4].shuffle();
		let questionText, answer;
		if (rand === 0) {
			questionText = 'равнодействующая всех сил, действующих на мяч';
			answer = nDown;
		} else {
			questionText = 'скорость мяча';
			answer = nTangent;
		}

		let paint1 = function (ctx) {
			
			ctx.translateToCenter();
			ctx.scale(1, -1);

			let points = [];
			for(let x = -109; x <= 109; x += 5) {
				points.push({x: x, y: trajectory(x)});
			}
			
			ctx.strokeStyle = om.secondaryBrandColors.iz();
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.moveTo(points[0].x, points[0].y);
			points.forEach(p => ctx.lineTo(p.x, p.y));
			ctx.stroke();

			// Точка броска и начальная скорость, как у ФИПИ: видно, в какую сторону летит мяч
			let x0 = points[0].x;
			let y0 = points[0].y;
			let v0 = calculateEndpointLineAtAngle(x0, y0, Math.atan(slopeAt(x0)), 30);
			ctx.fillStyle = 'black';
			ctx.strokeStyle = 'black';
			ctx.lineWidth = 1.5;
			ctx.fillKrug(x0, y0, 3);
			ctx.drawArrow(x0, y0, v0.x, v0.y);

			ctx.fillStyle = om.primaryBrandColors.iz();
			ctx.fillKrug(Ax, Ay, 4);

			let len = 45;
			ctx.strokeStyle = om.primaryBrandColors.iz();
			ctx.lineWidth = 2.5;
			
			// вниз
			ctx.drawArrow(Ax, Ay, Ax, Ay - len);
			// вверх
			ctx.drawArrow(Ax, Ay, Ax, Ay + len);
			// по горизонтали
			ctx.drawArrow(Ax, Ay, Ax + len, Ay);
			
			// по касательной
			let slope = slopeAt(Ax);
			let angle = Math.atan(slope);
			let v4 = calculateEndpointLineAtAngle(Ax, Ay, angle, len);
			ctx.drawArrow(Ax, Ay, v4.x, v4.y);

			ctx.scale(1, -1);
			ctx.font = "bold 18px liberation_sans";
			ctx.fillStyle = "black";
			ctx.textAlign = 'center';
			ctx.textBaseline = 'middle';

			// Номер — за остриём, на продолжении стрелки: не ложится ни на другие стрелки, ни на траекторию
			let labelBeyond = function (text, x2, y2) {
				let d = [x2 - Ax, y2 - Ay].veclength();
				ctx.fillText(text, x2 + 12 * (x2 - Ax) / d, -(y2 + 12 * (y2 - Ay) / d));
			};
			labelBeyond(nDown, Ax, Ay - len);
			labelBeyond(nUp, Ax, Ay + len);
			labelBeyond(nHorizontal, Ax + len, Ay);
			labelBeyond(nTangent, v4.x, v4.y);

			// «A» — позади точки (со стороны, откуда летит мяч), где нет стрелок, и по другую сторону
			// от траектории: на подъёме она позади уходит вниз, на спуске — вверх
			let back = -1;
			ctx.fillText('A', Ax + 16 * back, -(Ay + (slope * back > 0 ? -14 : 14)));

			// v₀ — слева от острия начальной скорости
			ctx.font = 'italic 18px serif';
			ctx.fillText('v', v0.x - 24, -v0.y);
			ctx.font = '12px serif';
			ctx.fillText('0', v0.x - 17, -v0.y + 6);
		};

		NAtask.setTask({
			text: 'Мяч брошен под углом к горизонту (см. рисунок). Сопротивление воздуха пренебрежимо мало. ' +
				'Какому из векторов 1–4 сонаправлена ' + questionText + ' в точке $A$?',
			answers: answer,
			analys: 'На мяч действует только сила тяжести, которая направлена вертикально вниз. ' +
				'Следовательно, равнодействующая всех сил и ускорение мяча направлены вертикально вниз (вектор ' + nDown + '). ' +
				'Вектор скорости всегда направлен по касательной к траектории движения (вектор ' + nTangent + ').',
			preference: [preference],
		});
		
		NAtask.modifiers.addCanvasIllustration({
			width: 400,
			height: 300,
			paint: paint1,
		});

	}, 1000);
})();
// https://phys-oge.sdamgia.ru/problem?id=24636
// ФИПИ 29E7E8
