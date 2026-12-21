'use strict';
// Склонение нарицательных существительных по таблице из словарей OpenCorpora.
// Таблицу (globalThis.chasNounTable, файл ext/az-nouns.js) собирает dev/pack-nouns.js —
// там же описан формат. Слово ищется как есть: строчные буквы, «ё» не равно «е».

var azNouns = null;
var azNounClasses = null;
var azNounEntries = Object.create(null);

function azNounIndex() {
	if (azNouns) return azNouns;
	azNouns = Object.create(null);
	var table = globalThis.chasNounTable;
	if (!table) return azNouns;
	azNounClasses = table.classes.map(function(c) { return c.split(','); });
	var lines = table.words.split('\n');
	var prev = '';
	for (var i = 0; i < lines.length; i++) {
		var m = /^([0-9a-z])([а-яё-]*)([0-9a-z]+)$/.exec(lines[i]);
		prev = prev.slice(0, parseInt(m[1], 36)) + m[2];
		azNouns[prev] = parseInt(m[3], 36);
	}
	return azNouns;
}

var azNounSlots = ['ie', 're', 'de', 've', 'te', 'pe', 'im', 'rm', 'dm', 'vm', 'tm', 'pm', 'r5'];

function azRegisterNoun(word) {
	if (typeof word !== 'string') return null;
	if (azNounEntries[word]) return azNounEntries[word];
	var id = azNounIndex()[word];
	if (id === undefined) return null;
	var c = azNounClasses[id];
	var stem = word.slice(0, word.length - c[0]);
	var entry = {rod: +c[1], odu: +c[2], chr: 1};
	for (var i = 4; i < c.length; i++)
		entry[azNounSlots[i - 4]] = stem + c[i];
	entry.skl = +c[3];
	azNounEntries[word] = entry;
	return entry;
}
