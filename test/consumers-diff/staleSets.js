'use strict';
// Тест: staleSets (dev/consumers-diff.js) — наборы (window.nabor.preferences в main.js),
// где осталась пропавшая метка preference.
// Бандл не нужен: consumers-diff.js подключается как модуль, main() при этом не запускается.

const { staleSets } = require('../../dev/consumers-diff.js');

module.exports = function (QUnit) {
	QUnit.module('consumers-diff: staleSets (dev/consumers-diff.js)');

	QUnit.test('staleSets: набор этого шаблона со старой меткой; новый, чужой шаблон и комментарий — нет', function (assert) {
		const mains = [
			{ file: 'zdn/a/main.js', text: "window.nabor.preferences['15245634'] = ['curd: число'];" },
			{ file: 'zdn/b/main.js', text: 'window.nabor.preferences["15245634"] = ["curdNumber"];' },
			{ file: 'zdn/c/main.js', text: "window.nabor.preferences['999'] = ['curd: число'];" },
			{ file: 'zdn/d/main.js', text: "window.comment='15245634';" },
			{ file: 'zdn/e/main.js', text: 'window.nabor.preferences[15245634] = ["pack", "curd: число"];' },
		];
		assert.deepEqual(staleSets(mains, '15245634', ['curd: число']), ['zdn/a/main.js: curd: число', 'zdn/e/main.js: curd: число']);
		assert.deepEqual(staleSets(mains, '15245634', []), [], 'меток не пропало');
	});
};
