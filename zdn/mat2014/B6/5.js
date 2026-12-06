(function() {
	'use strict';
	retryWhileError(function() {
		NAinfo.requireApiVersion(0, 2);
		let key = nabor.preferences && nabor.preferences['282855'] ? '282855' : '5';
		let preference1 = ['first', 'last', 'otherPosition'];
		let preference2 = ['threeCountries', 'fourCountries', 'fourKnownCountries'];
		let preference3 = ['gymnastics', 'shotPut', 'otherSport'];
		let mode = getSelectedPreferenceFromList(key, preference1);
		let dataMode = getSelectedPreferenceFromList(key, preference2);
		let sport = getSelectedPreferenceFromList(key, preference3);
		let groups = dataMode ? 4 : 3;
		let total = sl(20, 125);
		let counts = [].zapslch(0, groups - 2, 2, Math.floor(total * 0.6));
		counts.push(total - counts.sum());
		genAssert(counts[groups - 1] > 0);
		let selected = sl(0, groups - 1);
		let answer = counts[selected] / total;
		genAssertZ1000(answer);
		let countries = om.strany.re.iz(groups);
		let allKnown = dataMode === 2;
		let text;
		let otherPosition = [om.porchisl[2].t[1], om.porchisl[3].t[1], 'предпоследней', ordinalNumber(sl(4, total), 't', 1)].iz();
		if (sport === 1) {
			let otherPositionM = [om.porchisl[2].t[0], om.porchisl[3].t[0], 'предпоследним', ordinalNumber(sl(4, total), 't', 0)].iz();
			let descriptions = counts.map((n, i) => (i === 0 ? chislitlx(n, 'спортсмен') : n + ' —') + ' из ' + countries[i]);
			text = 'В соревнованиях по толканию ядра участвуют ' + descriptions.joinWithConjunction() +
				'. Порядок, в котором выступают спортсмены, определяется жребием. Найдите вероятность того, что спортсмен, выступающий ' +
				[om.porchisl[1].t[0], 'последним', otherPositionM][mode] + ', окажется из ' + countries[selected] + '.';
		} else {
			let gymnasticsName = 'гимнастике';
			let sportName = sport === 0 ? gymnasticsName : om.sport.de.iz();
			let participants = sportName === gymnasticsName ? 'гимнастки' : 'спортсменки';
			let descriptions = counts.slice(0, allKnown ? groups : groups - 1).map((n, i) => n + ' из ' + countries[i]);
			text = 'В чемпионате по ' + sportName + ' участвуют ' +
				(allKnown ? 'спортсменки: ' : chislitlx(total, 'спортсменка') + ': ') + descriptions.join(', ') +
				(allKnown ? '' : ', остальные — из ' + countries[groups - 1]) + '. Порядок, в котором выступают ' +
				participants + ', определяется жребием. Найдите вероятность того, что спортсменка, выступающая ' +
				[om.porchisl[1].t[1], 'последней', otherPosition][mode] + ', окажется из ' + countries[selected] + '.';
		}
		NAtask.setTask({text, answers: answer, preference: [preference1, preference2, preference3]});
	}, 20000);
})();
// 40E9C7, 50193E, 9AF104, A7A6A7, 18F6C2, 742B4C, BD4642, DDB2F7, D00C0E, 6B1B7F, 4EF1B4, 0D51BD, D2F122, 0F0DDF, 12AEAF, D598A5, 9820C4, 74BD9F, 1E739C, D0119A, 507994, CAFAEC, 664767, 8BA560, 9E5C82, 6510B1, D5BB23, 413FDD



