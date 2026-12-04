(function() {
	retryWhileError(function() {
		NAinfo.requireApiVersion(0, 2);

		let stroke = [4, 5];

		let matrixConnections = {
			0: [
				[1, stroke],
				[3, stroke],
				[12, stroke]
			],
			1: [9, 15, 17],
			2: [
				[1, stroke],
				[3, stroke],
				[20, stroke]
			],
			4: [
				[3, stroke], 5, 7
			],
			6: [5, 7, 15],
			8: [
				[0, stroke], 9, 13
			],
			12: [5, 13, 15],
			14: [9, 13, 15],
			18: [
				[2, stroke], 17, 23
			],
			20: [7, 15, 23],
			22: [15, 17, 23],
		};

		let par1 = new Parallelepiped({
			depth: sl(10, 20),
			height: sl(15, 20),
			width: sl(10, 20),
		});

		let par2 = new Parallelepiped({
			depth: sl(8, 15),
			height: sl(5, par1.height - 5),
			width: par1.width,
		});

		let par3 = new Parallelepiped({
			depth: par1.depth,
			height: par2.height,
			width: sl(5, 10),
		});

		let vertex3D = par1.verticesOfFigure.concat(par2.verticesOfFigure.map((elem) => shiftCoordinate3D(elem, {
			x: 0,
			y: -0.5 * (par1.depth + par2.depth),
			z: 0.5 * (par1.height - par2.height),
		}))).concat(par3.verticesOfFigure.map((elem) => shiftCoordinate3D(elem, {
			x: -0.5 * (par1.width + par3.width),
			y: 0,
			z: 0.5 * (par1.height - par3.height),
		})));

		vertex3D = vertex3D.map((elem) => shiftCoordinate3D(elem, {
			x: 0.5 * par3.width,
			y: 0,
			z: 0,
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

		let point2D = vertex3D.map((coord3D) => project3DTo2D(coord3D, camera));

		point2D = autoScale(vertex3D, camera, point2D, {
			startX: -160,
			finishX: 160,
			startY: -160,
			finishY: 160,
			maxScale: 100,
		});

		genAssert((point2D[12].y - point2D[3].y).abs() > 20);
		genAssert((point2D[13].y - point2D[3].y).abs() > 20);
		let preference = ['surfaceArea', 'volume'];
		let rand = getSelectedPreferenceFromList('27213', preference);

		let paint1 = function(ctx) {
			ctx.translateToCenter();
			ctx.lineWidth = 2;
			ctx.strokeStyle = om.secondaryBrandColors.iz();
			ctx.drawFigureVer2(point2D, matrixConnections);

			ctx.font = '20px liberation_sans';
			ctx.textAlign = 'center';
			ctx.textBaseline = 'middle';
			// У Parallelepiped верхние вершины 4, 5, 6, 7 стоят над 3, 0, 1, 2.
			let dimensions = [
				[8, 13, par2.height, -1],
				[7, 20, par1.height - par2.height, -1],
				[8, 9, par2.width, 1],
				[16, 17, par3.width, 1],
				[5, 4, par1.depth, -1],
				[13, 12, par2.depth, -1],
				[22, 23, par3.depth, 1],
			];
			dimensions.forEach(([start, end, value, side]) => {
				ctx.signSegmentOnSide(point2D[start].x, point2D[start].y,
					point2D[end].x, point2D[end].y, value, 18, 30, side);
			});

		};
		NAtask.setTask({
			text: 'Найдите ' + ['площадь поверхности', 'объём'][rand] +
				' многогранника, изображённого на рисунке (все двугранные углы — прямые).',
			preference: [preference],
			answers: [par1.surfaceArea + par2.surfaceArea + par3.surfaceArea - 2 * par2.height * par1.width - 2 * par2.height *
				par1.depth, par1.volume + par2.volume + par3.volume
			][rand],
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

