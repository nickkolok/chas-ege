//Задача 21 ЕГЭ-база (smekalka): отметки и умножение
(function(){
 'use strict';
 retryWhileError(function(){
  NAinfo.requireApiVersion(0, 2);

  // Отметок пять, как во всех заданиях ФИПИ; знаки умножения — в случайных местах, хотя бы один.
  var N = 5;
  var digs = [];
  for (var t0 = 0; t0 < N; t0++) digs.push(sl(2, 5));
  var cut = sl(1, (1 << (N - 1)) - 1);
  var chunks = [digs[0]];
  for (var t1 = 1; t1 < N; t1++) {
   if (cut >> (t1 - 1) & 1) chunks.push(digs[t1]);
   else chunks[chunks.length - 1] = chunks[chunks.length - 1] * 10 + digs[t1];
  }
  var P = chunks.production();
  genAssert(P >= 400 && P <= 15000, 'произведение — в пределах банка (414–13075)');
  var bankP = [414, 1150, 1338, 1398, 2007, 2097, 2118, 2230, 2330, 3138, 3177, 3345, 3440, 3495, 3530, 4707, 5230, 5295, 5575, 5825, 7845, 8825, 13075];
  genAssert(N != 5 || bankP.indexOf(P) < 0, 'это произведение занято прототипом банка');
  var means = [];
  for (var mask = 1; mask < (1 << (N - 1)); mask++) {
   for (var code = 0; code < Math.pow(4, N); code++) {
    var seq = [], cc = code;
    for (var t = 0; t < N; t++) { seq.push(2 + cc % 4); cc = Math.floor(cc / 4); }
    var ch = [seq[0]], pr = 1;
    for (var t2 = 1; t2 < N; t2++) {
     if (mask >> (t2 - 1) & 1) ch.push(seq[t2]);
     else ch[ch.length - 1] = ch[ch.length - 1] * 10 + seq[t2];
    }
    var pp = ch.production();
    if (pp == P) {
     var sm = seq.sum();
     var mn = (sm / N).round();
     means.pushUnique(mn);
    }
   }
  }
  genAssert(means.length == 1, 'итоговая отметка единственна');
  var name = om.maleNames.iz();
  var gen = sklonlxkand(name).re;
  NAtask.setTask({
   text: 'В конце четверти ' + name + ' выписал подряд все свои отметки по одному из предметов, их оказалось ' + N + ', и поставил между некоторыми из них знаки умножения. Произведение получившихся чисел оказалось равным ' + P + '. Какая отметка выходит у ' + gen + ' в четверти по этому предмету, если учитель ставит только отметки «2», «3», «4» или «5» и итоговая отметка в четверти является средним арифметическим всех текущих отметок, округлённым по правилам округления? (Например: 3,2 округляется до 3; 4,5 — до 5; 2,8 — до 3.)',
   answers: means[0],
 });
 }, 1000);
})();
//14211102
// ФИПИ D8D81E 15B142 D2F545 E29140 E73042 89FE4D 75D904 CBE70D 60C500 C02C74 2CD7BC 56B7B4 14071E 28FA2B 4572D4 9918D8 34A0D8 475D5F FCDF5F 289DE8 C102EA 79426C 7EFB8D EF0454 F594E4 0BEFE2 863405 D04F30
//chas-ege-selena
