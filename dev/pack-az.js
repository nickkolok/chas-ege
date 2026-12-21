'use strict';
// Az.Morph.init сначала ставит в очередь все чтения, затем ждёт их завершения.
// Отдаём данные после регистрации всех запросов, до запуска шаблонов.
function initOffline(Az, files) {
	const pending = [];
	const load = Az.load;
	Az.load = (url, type, done) => pending.push(() => {
		const value = files[url.split('/').pop()];
		if (type === 'json') return done(null, value);
		const binary = atob(value);
		const bytes = new Uint8Array(binary.length);
		for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
		done(null, bytes.buffer);
	});
	try {
		Az.Morph.init('dicts', function(error, morph) {
			if (error) throw error;
			globalThis.chasMorph = morph;
		});
		pending.forEach(read => read());
	} finally {
		Az.load = load;
	}
}

module.exports = function(grunt) {
	const fs = require('fs');
	const files = {};
	for (const name of fs.readdirSync('node_modules/az/dicts')) {
		const data = fs.readFileSync('node_modules/az/dicts/' + name);
		files[name] = name.endsWith('.json') ? JSON.parse(data) : data.toString('base64');
	}
	// Атрибуция — в самом файле: он раздаётся отдельно от остального кода
	const meta = Object.fromEntries(JSON.parse(fs.readFileSync('node_modules/az/dicts/meta.json', 'utf8')));
	const az = JSON.parse(fs.readFileSync('node_modules/az/package.json', 'utf8'));
	const banner = '/*!\n' +
		' * Az.js ' + az.version + ' — (c) ' + az.author + ', лицензия ' + az.license + ': https://github.com/deNULL/Az.js\n' +
		' * Морфологические словари — OpenCorpora (http://opencorpora.org), версия ' + meta.source_version +
		', ревизия ' + meta.source_revision + ',\n' +
		' * собраны pymorphy2 ' + meta.pymorphy2_version + '; лицензия CC BY-SA 3.0: https://creativecommons.org/licenses/by-sa/3.0/\n' +
		' * Файл собран dev/pack-az.js (Час ЕГЭ): код и словари без изменений, словари — в base64.\n' +
		' */\n';
	const script = banner + fs.readFileSync('node_modules/az/dist/az.min.js', 'utf8') +
		'\n;(' + initOffline.toString() + ')(typeof module === "object" ? module.exports : Az,' + JSON.stringify(files) + ');';
	grunt.file.write('dist/ext/az-offline.js', script);
	grunt.file.write('ext/az-offline.js', script);
	grunt.file.write('build/ext/az-offline.js', script);
};
