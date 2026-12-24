(function() {

for(var x=0.5;!(x.isZ()&&x>0);){
	var a=sluchch(2,10);
	var t=sluchch(4,10);
	var b=sluchch(2,t-1);
	var x=a*t/b-a;
}

var t1=slKrome(om.transportm.ie.indexOf('доисторический омнибус'), 0, om.transportm.ie.length-1);
var t3=om.transportm.r2[t1];
var t4=om.transportm.re[t1];

var t5=['первым','вторым'];
var p5=[x+a,x];
const preference = ['first_speed', 'second_speed'];
const v5 = getSelectedPreferenceFromList('26584', preference);

const text = 'Два '+t3+' одновременно отправились в '+(x*t)+'-километровый пробег. Первый ехал со скоростью, на '+
				a+' км/ч большей, чем скорость второго, и прибыл к финишу на '+chislitlx(b,'час')+
				' раньше второго. Найдите скорость '+
				t4+', пришедшего к финишу '+t5[v5]+'. Ответ дайте в км/ч.';


NAtask.setTask({
	text: text.replace(/"([^"]+)"/g, '«$1»'),
	answers: p5[v5],
	preference,
});
})();

//Обзад 26583б 26584
//Николай Авдеев
