(function() { 'use strict'; retryWhileError(function() {
    let a = sl(0.0001, 0.001, 0.0001);
    let b = -sl(0.1, 0.9, 0.01);
    let c = sl(1, 100);
    let x = sl(5, 100, 5);
    genAssert(x < -b / a, 'Запрашиваемая ванта вообще находится в пределах пролёта');
    let f = (x => a * x * x + b * x + c);
    genAssert(f(-b / (2 * a)) > 1, 'Ванты не опускаются до полотна и не провисают');
    let y = f(x);
    genAssertZ1000(y, 'Ответ имеет не более 3 знаков после запятой');

    // Схема моста — линиями холста. Раньше это была SVG-картинка через Blob, URL.createObjectURL
    // и new Image(): картинка рисовалась в onload, уже после paint, и в генераторе (jsdom, раннер,
    // бот примеров) чертёж был пустым. Схема та же: оси, пилоны, цепь, ванты, оттяжки, берега, вода.
    // Чертёж общий для всех задач: числа условия на нём не отмечены, как и на рисунке ФИПИ
    let paint1 = function(ct) {
        let deckY = 180; // полотно моста — ось Ox
        let left = 80; // левый пилон — ось Oy
        let right = 320;
        let topY = 40; // верх пилонов
        let lowY = 160; // нижняя точка цепи
        let middle = (left + right) / 2;
        let chainY = (px) => lowY - (lowY - topY) * ((px - middle) / (middle - left)).pow(2);
        let bottomY = 262; // дно реки
        let pylonBottomY = 216; // пилоны — до берега: кривая берега при x = left и x = right

        ct.strokeStyle = '#000';
        ct.fillStyle = '#000';

        // Берега и дно
        ct.lineWidth = 3;
        ct.beginPath();
        ct.moveTo(32, deckY);
        ct.bezierCurveTo(70, deckY, 80, bottomY, middle, bottomY);
        ct.bezierCurveTo(right, bottomY, 330, deckY, 368, deckY); // зеркально левому берегу
        ct.stroke();

        // Вода: три волнистые линии от берега до берега, нижние короче — берега сходятся
        ct.lineWidth = 1.5;
        for (let k = 0; k < 3; k++) {
            let waveY = deckY + 24 + 12 * k;
            let from = left - 12 + 12 * k;
            let to = right + 12 - 12 * k;
            let waveXs = [];
            for (let px = from; px <= to; px += 2) waveXs.push(px);
            ct.drawPolyline(waveXs, waveXs.map((px) => waveY + 4 * Math.sin((px - left) / 12)));
        }

        // Оттяжки пилонов
        ct.drawLine(left, topY, 38, deckY);
        ct.drawLine(right, topY, 362, deckY);

        // Ванты и их крепления к цепи
        let cableCount = 12;
        let cableX = [];
        for (let i = 1; i <= cableCount; i++) {
            cableX.push(left + (right - left) * i / (cableCount + 1));
        }
        cableX.forEach((px) => {
            ct.drawLine(px, chainY(px), px, deckY);
            ct.drawFilledCircle(px, chainY(px), 3);
        });

        // Цепь
        ct.lineWidth = 3;
        let chainXs = [];
        for (let px = left; px <= right; px += 2) chainXs.push(px);
        ct.drawPolyline(chainXs, chainXs.map(chainY));
        ct.drawFilledCircle(left, topY, 4);
        ct.drawFilledCircle(right, topY, 4);

        // Полотно — ось Ox, левый пилон — ось Oy, правый пилон
        ct.drawArrow(5, deckY, 392, deckY);
        ct.drawArrow(left, pylonBottomY, left, 8);
        ct.drawLine(right, pylonBottomY, right, topY);

        // Подписи
        ct.lineWidth = 1;
        ct.font = '15px liberation_sans';
        ct.fillText('y (м)', left - 50, 20);
        ct.fillText('x (м)', 360, deckY + 22);
        ct.fillText('0', left - 14, deckY + 17);

        ct.fillText('цепь', middle - 10, 62);
        ct.drawLine(middle - 12, 58, cableX[2], chainY(cableX[2]) + 12);
        ct.drawLine(middle + 25, 58, cableX[cableCount - 1] - 4, chainY(cableX[cableCount - 1] - 4));

        ct.fillText('ванта', left + 32, 62);
        ct.drawLine(left + 34, 66, cableX[0], chainY(cableX[0]) + 25);
        ct.fillText('ванта', right - 112, 112);
        ct.drawLine(right - 70, 116, cableX[cableCount - 3], 135);

        ct.fillText('полотно', middle - 5, deckY + 18);
        ct.drawLine(middle - 7, deckY + 13, middle - 35, deckY);

        [left, right].forEach((px) => {
            ct.save();
            ct.translate(px - 6, deckY - 8);
            ct.rotate(-Math.PI / 2);
            ct.fillText('пилон', 0, 0);
            ct.restore();
        });
    };

    NAtask.setTask({
        text: 'На рисунке изображена схема моста. ' +
            'Вертикальные пилоны связаны провисающей цепью. ' +
            'Тросы, которые свисают с цепи и поддерживают полотно моста, называются вантами. ' +
            'Введём  систему  координат:  ' + [
                'ось $Oy$ направим вертикально вверх вдоль одного из пилонов',
                'ось $Ox$ направим вдоль полотна моста'
            ].shuffleJoin(', а ') +
            ', как показано на рисунке. ' +
            'В этой системе координат линия, по которой провисает цепь моста, ' +
            'задаётся формулой ' +
            ('$$y=' + a + 'x^2 +' + b + 'x+' + c + ',$$').plusminus() +
            ' где $x$ и $y$ измеряются в метрах. ' +
            'Найдите длину ванты, расположенной в ' + chislitlx(x, 'метр', 'p$') + ' от пилона. ' +
            'Ответ дайте в метрах.',
        answers: y,
        authors: ['Aisse-258', 'NickKolok', 'mcFrene']
    });
    NAtask.modifiers.allDecimalsToStandard(true);
    chas2.task.modifiers.addCanvasIllustration({
        width: 400,
        height: 280,
        paint: paint1
    });
}, 2000);
})();
//mcFrene
/*РешуЕГЭ: 324467: 325722 325723 325724 325725 325726 325727 325728 325729 325730
*/
