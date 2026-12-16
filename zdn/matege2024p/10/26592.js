(function() {
	NAinfo.requireApiVersion(0, 2);
	const key = '26592';
	const workers = ['first_worker', 'second_worker'];
	const numberTypes = ['default', 'integer'];
	const v = getSelectedPreferenceFromList(key, workers);
	const integer = getSelectedPreferenceFromList(key, numberTypes);
	const step = integer ? 1 : 0.01;

	retryWhileError(function() {
		const A = sl(10, 600);
		const maxDifference = Math.min(A / 4 - 1, 30);
		const b = sl(1, integer ? Math.floor(maxDifference) : maxDifference, step);
		const x = sl(b + 1, 100, step);
		const n = (A * b) / (x * (x + b));
		if (integer)
			genAssert(Number.isInteger(n), 'Разница во времени должна быть целой');
		else
			genAssertZ1000(n, 'Время слишком дробное: ' + n);

		let detail = sklonlxkand(['деталь','заготовка','продукт','предмет','горшок','беляш','пирожок','бутерброд','кувшин','молоток','инструмент','игрушка'].iz());
		let rab = sklonlxkand(['рабочий','сотрудник','работник','мастер'].iz());
		let rab_num=['первый','второй'];
		let v1=sl1();
		let order = [['Заказ на', 'v'], ['Задание на изготовление', 'r']].iz();
		let kolvo=[[['медленнее','дольше'].iz(),'меньше'],['быстрее','больше']];

		NAtask.setTask({
			text: order[0]+' '+chislitlx(A, detail.ie, order[1])+' '+rab_num[v1]+' '+rab.ie+' выполняет на '+chislitlx(n, 'час')+' '+kolvo[1-v1][0]+', чем '+rab_num[1-v1]+'. '+
				['Сколько '+detail.rm+' '+['в','за'].iz()+' час делает '+rab_num[v]+' '+rab.ie+', если известно, что '+rab_num[1-v]+' '+['в','за'].iz()+' час делает на '+chislitlx(b, detail.ie,'v')+' '+kolvo[v][1]+'?',
				'Сколько '+detail.rm+' '+['в','за'].iz()+' час делает '+rab_num[v]+' '+rab.ie+', если известно, что он '+['в','за'].iz()+' час делает на '+chislitlx(b, detail.ie,'v')+' '+kolvo[1-v][1]+', чем '+rab_num[1-v]+'?'].iz(),
			answers: v==1 ? x : x+b,
			authors: ['Aisse-258'],
			preference: [workers, numberTypes],
		});
		NAtask.modifiers.allDecimalsToStandard();
		NAtask.modifiers.assertSaneDecimals();
	}, 2000000);
})();

/*РешуЕГЭ: 26592: 5791 39633 509604 642328 5793
	5795 5797 5799 5801 5803 39571 39573 39575
	39577 39579 39581 39583 39585 39587 39589
	39591 39593 39595 39597 39599 39601 39603
	39605 39607 39609 39611 39613 39615 39617
	39619 39621 39623 39625 39627 39629 39631
	642479 642549 642619 642689*/
