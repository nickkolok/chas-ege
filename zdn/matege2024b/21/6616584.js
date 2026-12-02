//Задача 21 ЕГЭ-база (smekalka): викторина и очки
(function(){
 'use strict';
 retryWhileError(function(){
  NAinfo.requireApiVersion(0, 2);

  var c = sluchch(10, 40, 1);
  var w = sluchch(1, 10, 1);
  var u = sl(0, 10);
  var p = sl(6, 10);
  var m = sluchch(9, 17, 1);
  var S = p * c - m * w;
  genAssert(S > 0, 'очки положительны');
  var Q = c + w + u;
  var cnt = 0;
  for (var cc = 0; cc <= Q; cc++) {
   var num = p * cc - S;
   if (num < 0 || !num.kratno(m)) continue;
   var ww = num / m;
   if (ww < 1 || cc + ww > Q) continue;
   cnt++;
  }
  genAssert(cnt == 1, 'число верных ответов единственно');
  NAtask.setTask({
   text: 'Список заданий викторины состоял из ' + chislitlx(Q, 'вопрос', '$r') + '. За каждый правильный ответ участник получал ' + chislitlx(p, 'очко', '$') + ', за неправильный ответ с него списывали ' + chislitlx(m, 'очко', '$') + ', а при отсутствии ответа давали 0 очков. Сколько верных ответов дал участник, набравший ' + chislitlx(S, 'очко', '$') + ', если известно, что по крайней мере один раз он ошибся?',
   answers: c,
 });
 }, 1000);
})();
//6616584
// ФИПИ 64F608 4B5758 E2AD2C B6503B 041C0F 3C4CD7 A650EA 9F3465 086A86 5E004B B57807 392D0A-2E96B765E95D83B34B2CF4ABB7F6BBBA 03871E 248027 990751 85058E AB4BBA DCD5EF 13866A B2E934
//chas-ege-selena
