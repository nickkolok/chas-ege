//Дано: a<2/8/10/16>, b<2/8/10/16>. Какое из чисел С, записанных в двоичной системе счисления, удовлетворяет неравенству a<C<b?
(function(){'use strict';
var systems = [8, 10, 16];
var m = systems.iz(); //система счисления числа a
systems.splice(systems.indexOf(m), 1);
var n = systems.iz(); //система счисления числа b

var a10 = sluchch(10,1000);
var b10 = sluchch(a10+2,a10+10);//обычно разница между a и b достаточно мала
var c10 = sluchch(a10+1,b10-1);

var a = intoAnotherSystem(a10,10,m);
var b = intoAnotherSystem(b10,10,n);
var C = intoAnotherSystem(c10,10,2);

// Основание системы — нижним индексом; \mathrm — чтобы буквы шестнадцатеричной записи были прямыми
window.vopr.txt='Дано: $a=\\mathrm{'+a+'}_{'+m+'}$, $b=\\mathrm{'+b+'}_{'+n+'}$. Какое из чисел $C$, записанных в двоичной системе счисления, удовлетворяет неравенству $a < C < b$?'+
	'<br/>';//Добавляем пустую строку между вопросом и вариантами ответа
window.vopr.ver=[
	C,
];
// Неверные ответы: два числа меньше a и два больше b. Границы — десятичные a10 и b10:
// a и b — записи в системах m и n (строки, у шестнадцатеричной — с буквами).
// Каждый диапазон — один раз: arrayOfUniqueValues даёт два разных числа из него
var wrongAnswers = arrayOfUniqueValues(2, 1, a10 - 1).concat(arrayOfUniqueValues(2, b10 + 1, 1100)).map(function(x) {
	return intoAnotherSystem(x, 10, 2);
});
window.vopr.nev=wrongAnswers;
window.vopr.rsh='';

AtoB();//Техническая функция, её удалять не надо

})();
//Анастасия Червинская
