(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // Противоположные прямоугольники имеют равные суммы периметров,
        // поэтому P_нл = P_вл + P_вр - P_вп (см. чертёж).
        let leftWidth = sl(2, 12, 1);
        let rightWidth = sl(2, 12, 1);
        let topHeight = sl(1, 10, 1);
        let bottomHeight = sl(1, 10, 1);

        let topLeftPerimeter = 2 * (leftWidth + topHeight);
        let topRightPerimeter = 2 * (rightWidth + topHeight);
        let bottomRightPerimeter = 2 * (rightWidth + bottomHeight);
        let bottomLeftPerimeter = 2 * (leftWidth + bottomHeight);

        genAssert(new Set([topLeftPerimeter, topRightPerimeter, bottomRightPerimeter, bottomLeftPerimeter]).size == 4,
            'Периметры всех четырёх прямоугольников должны различаться');

        let ctx;
        NAtask.setTask({
            text: 'Прямоугольник разбит на четыре меньших прямоугольника двумя прямолинейными разрезами. ' +
                'Периметры трёх из них (см. рис.) равны ' + topLeftPerimeter + ', ' + topRightPerimeter +
                ' и ' + bottomRightPerimeter + '. Найдите периметр четвёртого прямоугольника.',
            answers: bottomLeftPerimeter,
        });

        NAtask.modifiers.addCanvasIllustration({
            width: 300,
            height: 200,
            paint: function (ctx) {
                ctx.lineWidth = 2;
                ctx.strokeStyle = 'black';
                let x0 = 40, y0 = 30, w = 220, h = 140;
                let vx = x0 + w * leftWidth / (leftWidth + rightWidth);
                let hy = y0 + h * topHeight / (topHeight + bottomHeight);
                ctx.strokeRect(x0, y0, w, h);
                ctx.beginPath();
                ctx.moveTo(vx, y0);
                ctx.lineTo(vx, y0 + h);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(x0, hy);
                ctx.lineTo(x0 + w, hy);
                ctx.stroke();

                ctx.font = '18px liberation_sans';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = 'black';
                ctx.fillText(String(topLeftPerimeter), (x0 + vx) / 2, (y0 + hy) / 2);
                ctx.fillText(String(topRightPerimeter), (vx + x0 + w) / 2, (y0 + hy) / 2);
                ctx.fillText(String(bottomRightPerimeter), (vx + x0 + w) / 2, (hy + y0 + h) / 2);
                ctx.fillText('?', (x0 + vx) / 2, (hy + y0 + h) / 2);
            },
        });
    }, 2000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=229395
