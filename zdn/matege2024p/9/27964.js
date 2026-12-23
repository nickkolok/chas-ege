(function() {
	'use strict';
	retryWhileError(function() {
		let t1 = sl(-100, -10);
		let t2 = sl(1, -t1 - 1);
		let c = sl(1, 10, 0.5);

		let v0 = -(t1 + t2) * c;
		genAssert(v0 <= 200, 'начальная скорость не должна превышать 200 км/ч');

		let S = -t1 * t2 * c;
		let a = 2 * c;
		let rand = sl1();

		let the_vehicleRacingOnRoad = sklonlxkand(getAdequateVehicles(v0).iz());
		let the_humanSettlementDestination = sklonlxkand(getAdequateDestinations(v0).iz());
		let the_orderToFind = decor.orderToFind.iz();
		let distanceUnit = ["км", "м"][rand];
		let timeUnit = ["ч", "с"][rand];
		let decorPreFormula = [
			`(в ${distanceUnit}) от ${the_vehicleRacingOnRoad.re} до ${the_humanSettlementDestination.re} вычисляется по формуле`,
			`от ${the_vehicleRacingOnRoad.re} до ${the_humanSettlementDestination.re}, измеряемое в ${["километрах", "метрах"][rand]}, определяется выражением`
		].iz();
		let decorPostFormula = [`, прошедшее после выезда из ${the_humanSettlementDestination.re}`, ``].iz();
		const preference = ['timeToDistance', 'coverageBoundary'];
		const questionIndex = getSelectedPreferenceFromList('27964', preference);
		const decorQuestion = [
			`${the_orderToFind.toZagl()} время, прошедшее после выезда ${the_vehicleRacingOnRoad.re} из ${the_humanSettlementDestination.re}, если известно, что за это время расстояние до ${the_humanSettlementDestination.re} стало равно ${S} ${distanceUnit}.`,
			`Граница зоны гарантированного покрытия сотовой связи находится в ${S} ${distanceUnit} от ${the_humanSettlementDestination.re}. Через какое время после выезда из ${the_humanSettlementDestination.re} ${the_vehicleRacingOnRoad.ie} достигнет этой границы?`
		][questionIndex];

		NAtask.setTask({
			text: `${the_vehicleRacingOnRoad.ie.toZagl()} движется по ${the_humanSettlementDestination.de} со скоростью $v_0 = ${v0} \\ \\mbox{${distanceUnit}}/\\mbox{${timeUnit}}$. После выезда за пределы ${the_humanSettlementDestination.re} ${the_vehicleRacingOnRoad.ie} сразу начинает разгоняться с постоянным ускорением $a = ${a} \\ \\mbox{${distanceUnit}}/\\mbox{${timeUnit}}^2$. Расстояние ${decorPreFormula} $S = v_0 t + \\frac{a t^2}{2}$, где $t$ — время в ${["часах", "секундах"][rand]}${decorPostFormula}. ${decorQuestion} Ответ дайте в ${["минутах", "секундах"][rand]}.`,
			preference: [preference],
			answers: [t2 * 60, t2][rand],
			authors: ['mcFrene', 'Александра Суматохина'],
		});
		NAtask.modifiers.allDecimalsToStandard(true);
	}, 2000);
})();
//mcFrene
/*РешуЕГЭ: 27964: 28135, 41565, 41569, 621769, 621899, 660974, 28137, 28139, 28141,
28143, 28145, 41527, 41529, 41531, 41533, 41535, 41537, 41539, 41541, 41543, 41545,
41547, 41549, 41551, 41553, 41555, 41557, 41559, 41561, 41563, 41567
*/
