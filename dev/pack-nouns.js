'use strict';
// Таблица склонений нарицательных существительных из словарей Az.js (OpenCorpora).
// В браузер и в тесты едет не Az.js со словарями (14 МБ), а готовая таблица: слово → 12 форм,
// род, одушевлённость. Таблицу строит сам Az.js при сборке — тем же отбором, каким раньше
// работал адаптер lib/az-morphology.js во время выполнения, поэтому ответы те же.
//
// Формат (globalThis.chasNounTable):
//   classes — строки «cut,rod,odu,skl,ie,re,de,ve,te,pe,im,rm,dm,vm,tm,pm[,r5]»:
//     у слова отрезают cut букв с конца, к остатку приписывают окончания форм;
//   words — слова по алфавиту, по строке на слово: цифра base36 — сколько первых букв
//     взять у предыдущего слова, затем остаток слова, затем номер класса в base36.
//
// node dev/pack-nouns.js — собрать ext/az-nouns.js, build/ext/az-nouns.js, dist/ext/az-nouns.js
// (это же делает grunt pack-nouns); после сборки таблица разбирается кодом
// lib/az-morphology.js и сверяется со всеми статьями.
const fs = require('fs');
const path = require('path');

const DICTS = 'node_modules/az/dicts';
const CASES = ['i', 'r', 'd', 'v', 't', 'p'];
const SLOTS = [].concat(CASES.map(c => c + 'e'), CASES.map(c => c + 'm'));

// Az.Morph.init ставит в очередь все чтения и ждёт их; отдаём данные после регистрации запросов.
function loadAz(root) {
	const Az = require(path.join(root, 'node_modules/az'));
	const pending = [];
	const load = Az.load;
	let morph = null;
	Az.load = (url, type, done) => pending.push(() => {
		const data = fs.readFileSync(path.join(root, DICTS, url.split('/').pop()));
		if (type === 'json') return done(null, JSON.parse(data.toString('utf8')));
		done(null, data.buffer.slice(data.byteOffset, data.byteOffset + data.length));
	});
	try {
		Az.Morph.init('dicts', (error, m) => {
			if (error) throw error;
			morph = m;
		});
		pending.forEach(read => read());
	} finally {
		Az.load = load;
	}
	if (!morph) throw new Error('Az.Morph.init не вызвал обработчик');
	return morph;
}

// Слова-кандидаты: ключи words.dawg, у которых есть разбор «NOUN … nomn».
// Ключ dawgdic: слово в CP1251, байт 1, 4 байта номера парадигмы и формы.
function candidates(root) {
	const buf = fs.readFileSync(path.join(root, DICTS, 'words.dawg'));
	const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
	const dv = new DataView(ab);
	const unitsLength = dv.getUint32(0, true);
	const guideLength = dv.getUint32(unitsLength * 4 + 4, true);
	const units = new Uint32Array(ab, 4, unitsLength);
	const guide = new Uint8Array(ab, unitsLength * 4 + 8, guideLength * 2);
	const offset = base => ((base >> 10) << ((base & (1 << 9)) >> 6)) >>> 0;
	const label = base => (base & ((1 << 31) | 0xFF)) >>> 0;
	const follow = (c, index) => {
		const next = (index ^ offset(units[index]) ^ c) >>> 0;
		return label(units[next]) === c ? next : -1;
	};
	const pbuf = fs.readFileSync(path.join(root, DICTS, 'paradigms.array'));
	const list = new Uint16Array(pbuf.buffer.slice(pbuf.byteOffset, pbuf.byteOffset + pbuf.length));
	const paradigms = [];
	for (let i = 0, pos = 1; i < list[0]; i++) {
		const size = list[pos++];
		paradigms.push(list.subarray(pos, pos + size));
		pos += size;
	}
	const tags = JSON.parse(fs.readFileSync(path.join(root, DICTS, 'gramtab-opencorpora-int.json'), 'utf8'));
	const nomn = tags.map(t => /^NOUN/.test(t) && / .*nomn/.test(t));
	const letter = c => c >= 224 ? String.fromCharCode(0x430 + c - 224) : c === 184 ? 'ё' : c === 45 ? '-' : null;
	const words = new Set();
	// Обход в глубину: первый ребёнок — guide[2i], следующий брат — guide[2·ребёнок + 1]
	const stack = [[0, '']];
	while (stack.length) {
		const [index, key] = stack.pop();
		let c = guide[index << 1];
		while (c) {
			const child = follow(c, index);
			if (child < 0) break;
			if (c === 1) {
				// Разделитель: дальше 4 байта значения
				collectValues(child, [], key);
			} else {
				const ch = letter(c);
				if (ch) stack.push([child, key + ch]);
			}
			c = guide[(child << 1) + 1];
		}
	}
	// Все значения под разделителем (у омонимов их несколько)
	function collectValues(node, bytes, word) {
		if (bytes.length === 4) {
			const para = ((bytes[0] ^ 1) << 6) + (bytes[1] >> 1);
			const idx = ((bytes[2] ^ 1) << 6) + (bytes[3] >> 1);
			const p = paradigms[para];
			if (nomn[p[p.length / 3 + idx]]) words.add(word);
			return;
		}
		let c = guide[node << 1];
		while (c) {
			const child = follow(c, node);
			if (child < 0) break;
			collectValues(child, bytes.concat(c), word);
			c = guide[(child << 1) + 1];
		}
	}
	return [...words].filter(w => /^[а-яё-]+$/.test(w)).sort();
}

// Статья для слова — прежний адаптер lib/az-morphology.js (PR #4255), без изменений по смыслу:
// единственный словарный разбор нарицательного существительного в им. п. ед. ч.;
// по падежу и числу — первая форма без помет Abbr, Litr, Infr, Arch.
function nounEntry(word, morph) {
	const parses = morph(word).filter(p =>
		p.parser === 'Dictionary' && p.tag.NOUN && p.tag.sing && p.tag.nomn &&
		p.word === word && !p.tag.Name && !p.tag.Surn && !p.tag.Geox);
	if (parses.length !== 1) return null;
	const noun = parses[0];
	const rod = ['masc', 'femn', 'neut'].indexOf(noun.tag.GNdr);
	if (rod < 0 || !(noun.tag.anim || noun.tag.inan)) return null;
	const entry = {rod: rod, odu: noun.tag.anim ? 1 : 0, chr: 1};
	const cases = {nomn: 'i', gent: 'r', datv: 'd', accs: 'v', ablt: 't', loct: 'p'};
	for (let i = 0; i < noun.formCnt; i++) {
		const form = noun.inflect(i);
		const tag = form.tag;
		if (tag.Abbr || tag.Litr || tag.Infr || tag.Arch || !cases[tag.CAse]) continue;
		const key = cases[tag.CAse] + (tag.sing ? 'e' : 'm');
		if (!entry[key]) entry[key] = form.word;
		// Счётная форма: «5 человек», «5 лет»
		if (key === 'rm' && ((word === 'человек' && form.word === word) ||
			(word === 'год' && form.word === 'лет'))) entry.r5 = form.word;
	}
	if (entry.ie !== word || !SLOTS.every(k => entry[k])) return null;
	if (entry.ie === entry.re && entry.ie === entry.te) entry.skl = 0;
	else if (word.endsWith('мя') || word === 'путь') entry.skl = 4;
	else if (rod !== 2 && /[ая]$/.test(word)) entry.skl = 1;
	else entry.skl = rod === 1 ? 3 : 2;
	return entry;
}

// Класс слова: общее начало всех форм отрезается, остаются окончания
function classOf(entry) {
	const forms = SLOTS.map(k => entry[k]).concat(entry.r5 ? [entry.r5] : []);
	let stem = forms.reduce((a, f) => {
		let n = 0;
		while (n < a.length && a[n] === f[n]) n++;
		return a.slice(0, n);
	});
	return [entry.ie.length - stem.length, entry.rod, entry.odu, entry.skl]
		.concat(forms.map(f => f.slice(stem.length))).join(',');
}

function pack(root) {
	const morph = loadAz(root);
	const classIds = new Map();
	const classes = [];
	const rows = [];
	const entries = Object.create(null);
	let prev = '';
	for (const word of candidates(root)) {
		const entry = nounEntry(word, morph);
		if (!entry) continue;
		entries[word] = entry;
		const cls = classOf(entry);
		if (!classIds.has(cls)) {
			classIds.set(cls, classes.length);
			classes.push(cls);
		}
		let common = 0;
		while (common < 35 && common < prev.length && prev[common] === word[common]) common++;
		rows.push(common.toString(36) + word.slice(common) + classIds.get(cls).toString(36));
		prev = word;
	}
	return {table: {classes: classes, words: rows.join('\n')}, entries: entries};
}

// Разобрать таблицу кодом из lib/az-morphology.js и сверить с каждой статьёй
function verify(root, table, entries) {
	const sandbox = {chasNounTable: table};
	sandbox.globalThis = sandbox;
	const vm = require('vm');
	vm.createContext(sandbox);
	vm.runInContext(fs.readFileSync(path.join(root, 'lib/az-morphology.js'), 'utf8'), sandbox);
	const words = Object.keys(entries);
	for (const word of words) {
		const got = sandbox.azRegisterNoun(word);
		const want = entries[word];
		const keys = Object.keys(want).sort();
		if (!got || keys.join() !== Object.keys(got).sort().join() || keys.some(k => got[k] !== want[k]))
			throw new Error('pack-nouns: «' + word + '» из таблицы: ' + JSON.stringify(got) +
				', из Az.js: ' + JSON.stringify(want));
	}
	for (const word of ['', 'стол-', 'zzz', 'москва', 'красивый'])
		if (sandbox.azRegisterNoun(word) && !entries[word])
			throw new Error('pack-nouns: лишняя статья «' + word + '»');
	return words.length;
}

function banner(root) {
	const meta = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(root, DICTS, 'meta.json'), 'utf8')));
	const az = JSON.parse(fs.readFileSync(path.join(root, 'node_modules/az/package.json'), 'utf8'));
	return '/*!\n' +
		' * Таблица склонений существительных — выборка из морфологических словарей OpenCorpora\n' +
		' * (http://opencorpora.org), версия ' + meta.source_version + ', ревизия ' + meta.source_revision +
		', собранных pymorphy2 ' + meta.pymorphy2_version + '\n' +
		' * и распространяемых с Az.js ' + az.version + ' (© ' + az.author + ', ' + az.license +
		', https://github.com/deNULL/Az.js).\n' +
		' * Изменения: оставлены нарицательные существительные и 12 падежных форм; формат свой.\n' +
		' * Лицензия таблицы — CC BY-SA 3.0, как у словарей: https://creativecommons.org/licenses/by-sa/3.0/\n' +
		' * Файл собран dev/pack-nouns.js (Час ЕГЭ).\n' +
		' */\n';
}

function build(root) {
	const {table, entries} = pack(root);
	const checked = verify(root, table, entries);
	const script = banner(root) + 'globalThis.chasNounTable = ' + JSON.stringify(table) + ';\n';
	return {script: script, words: checked, classes: table.classes.length};
}

module.exports = function(grunt) {
	// Сборка таблицы — около 20 с; если входы не менялись, таблица та же
	const inputs = ['node_modules/az/package.json', 'dev/pack-nouns.js', 'lib/az-morphology.js'];
	const outputs = ['ext', 'build/ext', 'dist/ext'].map(dir => dir + '/az-nouns.js');
	const mtime = file => fs.statSync(file).mtimeMs;
	if (outputs.every(f => fs.existsSync(f)) &&
		Math.min(...outputs.map(mtime)) > Math.max(...inputs.map(mtime))) {
		grunt.log.writeln('az-nouns.js не устарел');
		return;
	}
	const result = build(process.cwd());
	for (const dir of ['ext', 'build/ext', 'dist/ext'])
		grunt.file.write(dir + '/az-nouns.js', result.script);
	grunt.log.writeln('az-nouns.js: ' + result.words + ' слов, ' + result.classes + ' классов, ' +
		(Buffer.byteLength(result.script) / 1024 / 1024).toFixed(2) + ' МБ');
};
module.exports.build = build;
module.exports.nounEntry = nounEntry;

if (require.main === module) {
	const root = path.join(__dirname, '..');
	const result = build(root);
	for (const dir of ['ext', 'build/ext', 'dist/ext']) {
		fs.mkdirSync(path.join(root, dir), {recursive: true});
		fs.writeFileSync(path.join(root, dir, 'az-nouns.js'), result.script);
	}
	console.log('az-nouns.js: ' + result.words + ' слов, ' + result.classes + ' классов, ' +
		(Buffer.byteLength(result.script) / 1024 / 1024).toFixed(2) + ' МБ');
}
