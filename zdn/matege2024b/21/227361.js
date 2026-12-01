(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // За один обмен число фишек уменьшается на (small - big),
        // поэтому число обменов - это разность количеств, делённая на эту величину.
        let bigChips = sl(2, 6, 1);
        let smallChips = sl(bigChips + 2, 16, 1);
        let exchanges = sl(3, 9, 1);
        let leftSmall = sl(1, 12, 1);

        let before = smallChips * exchanges + leftSmall;
        let after = before - (smallChips - bigChips) * exchanges;

        // после обменов ещё остаются и большие, и маленькие фишки
        genAssert(after > bigChips * exchanges, 'Больших фишек после обменов должно хватать');

        let boy = om.maleNames.iz();

        NAtask.setTask({
            text: boy + ' меняет маленькие фишки на большие. За один обмен он получает ' +
                chislitM(bigChips, 'большую фишку', 'большие фишки', 'больших фишек') + ', отдав ' +
                chislitM(smallChips, 'маленькую фишку', 'маленькие фишки', 'маленьких фишек') +
                '. До обменов у ' + sklonlxkand(boy).re + ' ' + selectVerbGender('было', boy) + ' ' +
                chislitlx(before, 'фишка') + ' (среди них были и большие, и маленькие), а после стало ' + after + '. ' +
                'Сколько обменов он совершил?',
            answers: exchanges,
        });
    }, 2000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=227361
