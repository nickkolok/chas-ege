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

	QUnit.test('staleSets: вложенный массив, набор на нескольких строках, `]` внутри метки', function (assert) {
		const mains = [
			{ file: 'zdn/a/main.js', text: "window.nabor.preferences['15245634'] = [['pack'], ['curd: число']];" },
			{ file: 'zdn/b/main.js', text: "window.nabor.preferences['15245634'] = [\n\t'pack',\n\t'curd: число',\n];" },
			{ file: 'zdn/c/main.js', text: "window.nabor.preferences['15245634'] = ['[a]', 'curd: число'];" },
			{ file: 'zdn/d/main.js', text: "window.nabor.preferences['15245634'] = [\n\t// было 'curd: число'\n\t'curdNumber',\n];" },
		];
		assert.deepEqual(staleSets(mains, '15245634', ['curd: число']),
			['zdn/a/main.js: curd: число', 'zdn/b/main.js: curd: число', 'zdn/c/main.js: curd: число'],
			'метка в комментарии — не набор');
	});

	QUnit.test('staleSets: два набора шаблона в одном main.js — по строке на каждый', function (assert) {
		const mains = [{
			file: 'zdn/a/main.js',
			text: "window.nabor.preferences['15245634'] = ['pack'];\nwindow.nabor.preferences['15245634'] = ['curd: число'];\n"
				+ "window.nabor.preferences['15245634'] = ['curd: число', 'pack: старое'];",
		}];
		assert.deepEqual(staleSets(mains, '15245634', ['curd: число', 'pack: старое']),
			['zdn/a/main.js: curd: число', 'zdn/a/main.js: curd: число, pack: старое']);
	});
};
