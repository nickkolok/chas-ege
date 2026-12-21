(function() {
	retryWhileError(function() {
		NAinfo.requireApiVersion(0, 2);

		const key = '27965';
		const formulations = ['acceleration', 'deceleration'];
		const timeFormulations = ['afterStart', 'firstSeconds'];
		const distanceUnits = ['meters', 'metersShort'];
		const formulation = getSelectedPreferenceFromList(key, formulations);
		const timeFormulation = getSelectedPreferenceFromList(key, timeFormulations);
		const distanceUnit = getSelectedPreferenceFromList(key, distanceUnits);
		const interval = [
			'За $t$ секунд после начала торможения',
			'За первые $t$ секунд торможения ($0 \\le t \\le v_0/a$)',
		][timeFormulation];
		const braking = [
			'с постоянным ускорением, направленным против движения и равным по модулю',
			'с постоянным замедлением',
		][formulation];

		let a = sl(10,100)/10;//ускорение
		let v0 = sl(a*10,300)/10;//скорость
		let t1 = sl(10,v0/a*10)/10;//время
		let S = v0*t1-a*t1*t1/2;//путь
		genAssert(S>0, 'Путь отрицателен')
		let t2 = 2*v0/a-t1;

		let answ = Math.min(t1,t2);
		genAssertZ1000(answ);

		let transp = decor.vehicleRacingOnRoad.iz();
		let transp_skl=sklonlxkand(transp);

		const distance = distanceUnit ? '$' + S.ts() + '$~м' : chislitlx(S, 'метр', 'v$', '~');

		NAtask.setTask({
			text: [transp.toZagl()+', движущ'+['ийся','аяся','ееся','иеся'][transp_skl.rod]+' со скоростью $v_0='+v0.ts()+' \\dfrac{\\mbox{м}}{\\mbox{с}}$,'
			      ,'Движущ'+['ийся','аяся','ееся','иеся'][transp_skl.rod]+' со скоростью $v_0='+v0.ts()+' \\dfrac{\\mbox{м}}{\\mbox{с}}$ '+transp].iz()
			     +' начал'+['','а','о','и'][transp_skl.rod]+' торможение ' + braking + ' $a = '+a.ts()
			     +' \\dfrac{\\mbox{м}}{{\\mbox{с}}{}^2}$. ' + interval + ' он'+['','а','о','и'][transp_skl.rod]+' '
			     +['прош'+['ёл','ла','ло','ли'][transp_skl.rod],'проехал'+['','а','о','и'][transp_skl.rod]].iz()+' '
			     +['путь','расстояние'].iz()+' $S=v_0 t-\\dfrac{at^2}{2}({\\mbox{м}})$'
			     +'. Определите время, прошедшее с момента начала торможения, если известно, что за это время '
			     +transp+' проехал'+['','а','о','и'][transp_skl.rod] + ' ' + distance + '. Ответ дайте в секундах.',
			answers: answ,
			preference: [formulations, timeFormulations, distanceUnits],
		});
	}, 1000);
})();
//Aisse-258
/*РешуЕГЭ 27965, 41635, 520655, 520696
, 28147, 28149, 28151, 28153, 28155
, 28157, 28159, 41571, 41573, 41575
, 41577, 41579, 41581, 41583, 41585
, 41587, 41589, 41591, 41593, 41595
, 41597, 41599, 41601, 41603, 41605
, 41607, 41609, 41611, 41613, 41615
, 41617, 41619, 41621, 41623, 41625
, 41627, 41629, 41631, 41633*/
