(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let names = om.childMaleNames;
		let pupil = sklonlxkand(names.iz());
		let bigPerExchange = sl(1, 6);
		let smallPerExchange = sl(bigPerExchange + 3, 15);
		let exchangesCount = sl(3, 10);
		let chipsBefore = smallPerExchange * exchangesCount + sl(1, 12);
		let chipsAfter = chipsBefore - (smallPerExchange - bigPerExchange) * exchangesCount;

		NAtask.setTask({
			text: pupil.ie.toZagl() + ' меняет маленькие фишки на большие. За один обмен он получает ' +
				chislitM(bigPerExchange, 'большую фишку', 'большие фишки', 'больших фишек', true) +
				', отдав ' + chislitM(smallPerExchange, 'маленькую', 'маленькие', 'маленьких', true) +
				'. До обменов у ' + pupil.re + ' ' + chislit(chipsBefore, 'была', 'были', 'было') + ' ' +
				chislitlx(chipsBefore, 'фишка', 'v$') +
				' (среди них были и большие, и маленькие), а после стало $' + chipsAfter +
				'$. Сколько обменов он совершил?',
			answers: exchangesCount,
		});
	}, 1000);
})();
// ФИПИ: F9E556 E12630 5ED580 FEF4DB 4D1C22 1473DA 7A5A50 6F54A4 627B62 ED5722 0BEACA C2CABE
