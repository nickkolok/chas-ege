(function() {
	retryWhileError(function() {
		NAinfo.requireApiVersion(0, 2);
		let key = '11502';
		let preference = ['midline', 'side'];

		let rand = getSelectedPreferenceFromList(key, preference);

		let triple = om.pifagtr.iz();
		let legs = triple.slice(0, 2).iz(2);
		let scale = sl(1, 6);
		let side = triple[2] * scale;

		let letters = latbukv.slice(0, 3).concat(['K', 'N', 'M']);

		let triangle = new Triangle({
			lengths: {
				lengthAB: 2 * legs[0] * scale,
				lengthBC: side,
				lengthCA: side,
			},
			supplementary: {
				calculateHeights: true,
				calculateMidlines: true
			}
		});

		let height = triangle.heightCLength;
		genAssertDecimalPlaces(height, 2, 'Высота слишком дробная');

		triangle.addVertexToConnectionMatrix([triangle.heightC.pe], 'C');
		triangle.addVertexToConnectionMatrix(triangle.midlinePointsAB, 'E');

		triangle.connectVerticesInConnectionMatrix([4, 5]);

		let points = autoScale(triangle.vertices);

		let paint1 = function(ctx) {

			ctx.translateToCenter();

			ctx.scale(1, -1);
			ctx.strokeStyle = om.secondaryBrandColors.iz();

			ctx.lineWidth = 2;
			ctx.drawFigure(points, triangle.connectionMatrix);

			ctx.strokeStyle = om.primaryBrandColors.iz();

			ctx.arcBetweenSegments([points[2], points[3], points[0]], 15);

			ctx.strokeInMiddleOfSegment(points[0].x, points[0].y, points[3].x, points[3].y, 7);
			ctx.strokeInMiddleOfSegment(points[1].x, points[1].y, points[3].x, points[3].y, 7);

			ctx.signVertices(points, letters, {above: [2, 4, 5]});
		};

		NAtask.setTask({
			text: `В равнобедренном треугольнике $ABC$ медиана $CK = ${height}$`,
			questions: [
				[{
					text: `, боковая сторона $AC = ${triangle.lengthCA}$. Найдите длину отрезка $MN$, если известно, что он соединяет середины боковых сторон.`,
					answers: triangle.midlineABLength,
				}, {
					text: `, отрезок $MN$, соединяющий середины боковых сторон, равен $${triangle.midlineABLength}$. Найдите боковую сторону $AC$.`,
					answers: triangle.lengthCA,
				}][rand]
			],

			authors: ['Александра Суматохина'],
			preference: [preference],
		});
		NAtask.modifiers.variativeABC(letters);

		NAtask.modifiers.addCanvasIllustration({
			width: 400,
			height: 400,
			paint: paint1,
		});
		NAtask.modifiers.allDecimalsToStandard(true);
	}, 1000);

})();
// https://base.mathege.ru/clones/?position=16&parent=11502
// https://base.mathege.ru/clones/?position=16&parent=11472
