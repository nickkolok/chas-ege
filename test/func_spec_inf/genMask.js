'use strict';
// Тест: genMask и genWrongWordForMask (lib/func_spec_inf.js) — маска с буквой, и неверное имя
// для неё находится (шаблон zdn/inf/A4/1.js). Маски из одних «?» и «*» («***??*») вешали
// genWrongWordForMask: им удовлетворяет любое достаточно длинное имя.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): функции глобальные.

module.exports = function (QUnit) {
	QUnit.module('func_spec_inf: genMask (lib/func_spec_inf.js)');

	// Маска как регулярное выражение на имя целиком
	const fullMatch = (mask) => new RegExp('^' + mask.replace(/\*/g, '[a-z]*').replace(/\?/g, '[a-z]') + '$');

	QUnit.test('В маске всегда есть буква и «?»', function (assert) {
		let withoutLetter = 0;
		let withoutQuestion = 0;
		for (let i = 0; i < 2000; i++) {
			const mask = genMask();
			if (!/[a-z]/.test(mask)) withoutLetter++;
			if (!/\?/.test(mask)) withoutQuestion++;
		}
		assert.strictEqual(withoutLetter, 0, 'масок без буквы из 2000');
		assert.strictEqual(withoutQuestion, 0, 'масок без «?» из 2000');
	});

	QUnit.test('genWrongWordForMask: имя не подходит под маску, genWordForMask — подходит', function (assert) {
		let wrongMatches = 0;
		let rightMisses = 0;
		for (let i = 0; i < 500; i++) {
			const mask = genMask();
			const re = fullMatch(mask);
			if (re.test(genWrongWordForMask(mask))) wrongMatches++;
			if (!re.test(genWordForMask(mask))) rightMisses++;
		}
		assert.strictEqual(wrongMatches, 0, 'неверных имён, которые подходят под маску');
		assert.strictEqual(rightMisses, 0, 'верных имён, которые не подходят');
	});
};
