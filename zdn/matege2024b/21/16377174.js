//Задача 21 ЕГЭ-база (smekalka): обмен фишек
(function(){
 'use strict';
 retryWhileError(function(){
  NAinfo.requireApiVersion(0, 2);

  var g = sl(2, 6);
  var s = sluchch(g + 2, 16, 1);
  var k = sl(3, 8);
  var N0 = s * k + sl(1, 12);
  var N1 = N0 - (s - g) * k;
  genAssert(N1 >= 1, 'фишки остались');
  // Из наборов банка (F9E556 и соседние прототипы) в диапазонах генератора
  // (g ∈ [2,6], s ∈ [g+2,16], k ∈ [3,8], r ∈ [1,12]) достижимы только эти два.
  var bank = [[4,8,50,30],[5,13,50,26]];
  var key = [g, s, N0, N1];
  var hit = bank.some(function (t) { return t.equalAr(key); });
  genAssert(!hit, 'этот набор занят прототипом банка');
  NAtask.setTask({
   text: 'Петя меняет маленькие фишки на большие. За один обмен он получает ' + chislitM(g, 'большую фишку', 'большие фишки', 'больших фишек', true, true) + ', отдав ' + chislitM(s, 'маленькую фишку', 'маленькие фишки', 'маленьких фишек', true, true) + '. До обменов у Пети ' + chislit(N0, 'была', 'было', 'было') + ' ' + chislitlx(N0, 'фишка', '$.') + ' (среди них были и большие, и маленькие), а после их стало $' + N1 + '$. Сколько обменов он совершил?',
   answers: k,
 });
 }, 1000);
})();
//16377174
// ФИПИ F9E556 E12630 5ED580 FEF4DB 4D1C22 1473DA 7A5A50 6F54A4 627B62 ED5722 0BEACA C2CABE
//chas-ege-selena
