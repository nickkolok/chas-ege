(function() {
	retryWhileError(function() {
		NAinfo.requireApiVersion(0, 2);
		let depth = sl(10, 20);
		let height = sl(15, 20);
		let width = sl(10, 20);
		let rearDepth = sl(8, 15);
		let ledgeHeight = sl(5, height - 5);
		let leftWidth = sl(5, 10);
		let lowerHeight = height - ledgeHeight;
		let right = leftWidth + width;
		let back = rearDepth + depth;
		let solid = new RectilinearSolid([
			[leftWidth, rearDepth, 0, right, back, height],
			[leftWidth, 0, lowerHeight, right, rearDepth, height],
			[0, rearDepth, lowerHeight, leftWidth, back, height],
		]);
		let labels = [
			{from: [right, 0, lowerHeight], to: [right, 0, height], text: ledgeHeight, direction: [1, 0]},
			{from: [right, rearDepth, 0], to: [right, rearDepth, lowerHeight], text: lowerHeight, direction: [1, 0]},
			{from: [leftWidth, 0, height], to: [right, 0, height], text: width, direction: [0, -1]},
			{from: [0, rearDepth, height], to: [leftWidth, rearDepth, height], text: leftWidth, direction: [0, -1]},
			{from: [0, rearDepth, height], to: [0, back, height], text: depth, direction: [-1, -1]},
			{from: [right, 0, height], to: [right, rearDepth, height], text: rearDepth, direction: [1, -1]},
		];
		let projection = rectilinearSolidProjection();
		genAssert(width - projection.kx * rearDepth >= 5, 'Подписи ширины и глубины должны быть раздельны');
		genAssert(depth * projection.kz >= 4, 'Ребро глубины должно быть различимо');
		let preference = ['surfaceArea', 'volume'];
		let rand = getSelectedPreferenceFromList('27213', preference);
		NAtask.setTask({
			text: 'Найдите ' + ['площадь поверхности', 'объём'][rand] +
				' многогранника, изображённого на рисунке (все двугранные углы — прямые).',
			preference: [preference],
			answers: rand ? solid.volume() : solid.surfaceArea(),
		});
		NAtask.modifiers.addCanvasIllustration({
			width: 400,
			height: 400,
			paint: ctx => ctx.drawRectilinearSolid(solid, {labels}),
		});
	}, 1000);
})();
//27193 25671 25673 25675 25677 25679
