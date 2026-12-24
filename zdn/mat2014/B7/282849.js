(function(){'use strict';

const powers = ['cube', 'higherOddPower'];
const higher = getSelectedPreferenceFromList('282849', powers);
var a=sluchch(1,9).pm();
var b=slKrome(a.abs(),1,9).pm();
var q=sluchch(2,7);

var n = higher ? (q == 2 ? sluchch(5, 13, 2) : 5) : 3;

var sgn=[-1,1].iz();
var part;

if((a*a-a*b+sgn*q)!=0)
    part='('+(b-a)+'x+'+(a*a-a*b+sgn*q)+')^{'+n+'}';
else if(b-a!=1)
    part='('+(b-a)+'x'+')^{'+n+'}';
else
    part=(b-a)+'x^{'+n+'}';

chas2.task.setEquationTask({
    parts: [part, sgn*Math.pow(q,n)],
    roots: a,
    preference: powers,
    enablePartsSubtraction: 1,
});
})();

//282849
//282850
//Белозоров Никита
