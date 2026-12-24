//Задача 21 ЕГЭ-база (smekalka): бензоколонки на кольце
(function(){
 'use strict';
 retryWhileError(function(){
  NAinfo.requireApiVersion(0, 2);

  var u = sluchch(36, 84, 2);
  var v = sl(3, 9);
  var w = sluchch(10, 30, 2);
  var x = u + v - w;
  genAssert(x >= 2, 'четвёртая дуга положительна');
  var ab = u + v, av = x, vg = v + w, ga = u;
  genAssert(new Set([ab, av, vg, ga]).size == 4, 'расстояния различны');
  NAtask.setTask({
   text: 'На кольцевой дороге расположено четыре бензоколонки: А, Б, В и Г. Расстояние между А и Б — ' + ab + ' км, между А и В — ' + av + ' км, между В и Г — ' + vg + ' км, между Г и А — ' + ga + ' км (все расстояния измеряются вдоль кольцевой дороги по кратчайшей дуге). Найдите расстояние (в километрах) между Б и В.',
   answers: w,
 });
 }, 1000);
})();
//230646
// ФИПИ 0384F6 C382FD 003576 84F878 0A4EBE 9A0DB6 11B914 B1185D C81957 3B425F 01B9A2 D4FE62 CBE75C
//chas-ege-selena
