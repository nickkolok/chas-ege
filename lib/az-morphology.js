'use strict';

var azNouns = Object.create(null);
function azRegisterNoun(word, morph) {
	if (azNouns[word]) return azNouns[word];
	if (!morph || typeof word !== 'string' || !/^[а-яё-]+$/.test(word)) return null;
	var variants = morph(word);
	var parses = variants.filter(function(p) {
		return p.parser === 'Dictionary' && p.tag.NOUN && p.tag.sing && p.tag.nomn &&
			p.word === word && !p.tag.Name && !p.tag.Surn && !p.tag.Geox;
	});
	if (parses.length !== 1) return null;
	var noun = parses[0];
	var rod = ['masc', 'femn', 'neut'].indexOf(noun.tag.GNdr);
	if (rod < 0 || !(noun.tag.anim || noun.tag.inan)) return null;
	var entry = {rod: rod, odu: noun.tag.anim ? 1 : 0, chr: 1};
	// В одной парадигме встречаются сокращения («мес») и книжные формы («сынов»).
	var cases = {nomn:'i', gent:'r', datv:'d', accs:'v', ablt:'t', loct:'p'};
	for (var i = 0; i < noun.formCnt; i++) {
		var form = noun.inflect(i);
		var tag = form.tag;
		if (tag.Abbr || tag.Litr || tag.Infr || tag.Arch || !cases[tag.CAse]) continue;
		var key = cases[tag.CAse] + (tag.sing ? 'e' : 'm');
		if (!entry[key]) entry[key] = form.word;
		if (key === 'rm' && ((word === 'человек' && form.word === word) ||
			(word === 'год' && form.word === 'лет'))) entry.r5 = form.word;
	}
	if (entry.ie !== word || !Object.values(cases).every(c => entry[c + 'e'] && entry[c + 'm'])) return null;
	if (entry.ie === entry.re && entry.ie === entry.te) entry.skl = 0;
	else if (word.endsWith('мя') || word === 'путь') entry.skl = 4;
	else if (rod !== 2 && /[ая]$/.test(word)) entry.skl = 1;
	else entry.skl = rod === 1 ? 3 : 2;
	azNouns[word] = entry;
	return entry;
}
