(function() {
	lx_declareClarifiedPhrase('площадь', 'поверхности');
	lx_declareClarifiedPhrase('диаметр', 'основания');
	lx_declareClarifiedPhrase('радиус', 'основания');
	lx_declareClarifiedPhrase('площадь', ' боковой поверхности');

		retryWhileError(function() {
		const answerForms = ['directAnswer', 'scaledAnswer'];
		const direct = getSelectedPreferenceFromList('245351', answerForms) === 0;
		NAinfo.requireApiVersion(0, 2);
		let key = '245351';
		let preference1 = ['questionSphere', 'questionCone'];
		let preference2 = ['baseRadiusCone', 'sideSurfaceAreaCone', 'volumeCone', 'generatrixCone', 'baseAreaCone'];
		let preference3 = ['surfaceAreaSphere', 'volumeSphere', 'radiusSphere'];
		let randFind = getSelectedPreferenceFromList(key, preference1);
		let randGivenForCone = getSelectedPreferenceFromList(key, preference2);
		let randGivenForSphere = getSelectedPreferenceFromList(key, preference3);

		let sphere = new Sphere(sl(1, 100) * [1, (2).sqrt()][Number(randFind && !(randGivenForCone == 2 && randGivenForSphere == 1))]);
		let cone = new Cone({
			radius: sphere.radius,
			height: sphere.radius
		});

		let nameCone = [
			['радиус основания', cone.radius],
			['площадь боковой поверхности', cone.sideSurfaceArea],
			['объём', cone.volume],
			['образующая', cone.generatrix],
			['площадь основания', cone.baseArea]
		][randGivenForCone];

		if(randFind == 0 && randGivenForCone == 3){
			nameCone[1] = nameCone[1].pow(2).texsqrt(1);
		} else if(randFind == 0) {
			nameCone[1] = nameCone[1].texpi();
		}



		let nameSphere = [
			['площадь поверхности', sphere.surfaceArea],
			['объём', sphere.volume],
			['радиус', sphere.radius],
		][randGivenForSphere];

		if(randFind == 1 &&  randGivenForCone == 3) {
			nameSphere[1] = nameSphere[1].pow(2).texsqrt(1);
		} else if(randFind == 1) {
			nameSphere[1] = nameSphere[1].texpi();
		}



		if (direct && randGivenForCone === 2 && randGivenForSphere === 1) {
			// Радиус основания и высота конуса равны радиусу шара.
			nameCone[1] = sl(1, 50);
			nameSphere[1] = 4 * nameCone[1];
		}

		let paint1 = function(ctx) {

			ctx.lineWidth = 2;
			ctx.strokeStyle = om.secondaryBrandColors;
			ctx.translate(100, 40);
			ctx.scale = (100, 100);

			ctx.translate(0, 80);
			ctx.drawArc(100, 80, 180, 0, 2 * Math.PI);

			ctx.setLineDash([4, 5]);
			ctx.strokeStyle = om.primaryBrandColors.iz();
			ctx.drawEllipse(100, 80, 180, 30, 0, Math.PI, 2 * Math.PI);

			ctx.setLineDash([0, 0]);
			ctx.drawEllipse(100, 80, 180, 30, 0, 0, Math.PI);

			//пирамида
			ctx.setLineDash([4, 5]);
			ctx.drawEllipse(100, 80, 180, 30, 0, Math.PI, 2 * Math.PI);
			ctx.drawLine(100 - 180, 80, 100, 80 - 180);
			ctx.drawLine(100 + 180, 80, 100, 80 - 180);

		};
		NAtask.setTask({
			text: ['Около конуса описана сфера (сфера содержит окружность основания конуса и его вершину)',
				'Конус вписан в шар (см. рисунок)'
			].iz() + '. ' + ['Центр сферы совпадает с центром основания конуса',
				'Радиус основания конуса равен радиусу шара'
			].iz() + '. ' + [
				nameCone[0].toZagl() + ' конуса ' + ['равен', 'равна'][sklonlxkand(nameCone[0]).rod] + ' $' +
				nameCone[1] + '$. Найдите ' + sklonlxkand(nameSphere[0]).ve + ' шара',
				nameSphere[0].toZagl() + ' шара ' + ['равен', 'равна'][sklonlxkand(nameSphere[0]).rod] + ' $' +
				nameSphere[1] + '$. Найдите ' + sklonlxkand(nameCone[0]).ve.replace('образующаю', 'образующую') +
				' конуса'
			][randFind] + '.',
			answers: [nameSphere[1], nameCone[1]][randFind],
			preference: [preference1, preference2, preference3, answerForms],
		});

		NAtask.modifiers.multiplyAnswerByPI();
		NAtask.modifiers.allDecimalsToStandard(true);
		NAtask.modifiers.assertSaneDecimals();
		NAtask.modifiers.addCanvasIllustration({
			width: 400,
			height: 400,
			paint: paint1,
		});
	}, 10000);

})();
//245351 269439 509561 509603 269441 269443 269445 269447 269449 269451 269453 269455 269457 269459 269461 269463 269465 269467 269469 269471 269473 269475 269477 269479 269481 269483 269485 269487 269489
