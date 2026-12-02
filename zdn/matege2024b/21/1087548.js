(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let leftWidth = sl(1, 15);
		let rightWidth = sl(1, 15);
		let topHeight = sl(1, 15);
		let bottomHeight = sl(1, 15);

		let leftTopArea = leftWidth * topHeight;
		let rightTopArea = rightWidth * topHeight;
		let rightBottomArea = rightWidth * bottomHeight;
		let leftBottomArea = leftWidth * bottomHeight;

		NAtask.setTask({
			text: 'Прямоугольник разбит на четыре меньших прямоугольника двумя прямолинейными разрезами. ' +
				'Площади трёх из них, начиная с левого верхнего и далее по часовой стрелке, равны ' +
				'$' + leftTopArea + '$, $' + rightTopArea + '$ и $' + rightBottomArea + '$. ' +
				'Найдите площадь четвёртого прямоугольника.',
			answers: leftBottomArea,
		});
	});
})();
// ФИПИ: A9F6B4 3D0CBD DAB767 10983C D88444 8C23FD 4F8376 119820 BB77AD 147AA4 A82BA1 EFA2A6 A42AE2 FFAD65 A51A67 55F08C 92AB4B
