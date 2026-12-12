(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // Формулировки ФИПИ (группа «печенье, сырки», ЕГЭ-база, задание 1): пачка — цена 20–60
        // и сумма 200–1000, как раньше; сырок — как у ФИПИ: цена 12–19, сумма 90–250, кратная 5,
        // и четыре формулировки вопроса: «число» или «количество», «сырков» или «таких сырков»
        // Метки preference — идентификаторы; слова вопроса про сырки — в curdWording по метке
        let key = '15245634';
        let curdWording = {
            curdNumber: 'число',
            curdQuantity: 'количество',
            curdNumberSuch: 'число таких',
            curdQuantitySuch: 'количество таких',
        };
        let preference = ['pack'].concat(Object.keys(curdWording));
        let variant = preference[getSelectedPreferenceFromList(key, preference)];
        let isCurd = variant !== 'pack';

        let price = isCurd ? sl(12, 19) : sl(20, 60);
        let budget = isCurd ? sl(90, 250, 5) : sl(200, 1000);

        let maxPacks = (budget / price).floor();

        genAssert(maxPacks > 2, "Слишком мало пачек задачи");

        genAssert(budget % price != 0, "бюджет на цену не должен делиться нацело");

        let priceRub = chislitlx(price, 'рубль', 'v$');
        let budgetRub = chislitlx(budget, 'рубль', 'v$');
        let text;
        if (isCurd) {
            text = 'Сырок стоит ' + priceRub + '. Какое наибольшее ' + curdWording[variant] +
                ' сырков можно купить на ' + budgetRub + '?';
        } else {
            let pack = sklonlxkand(['печенье', 'чай', 'ряженка', 'молоко', 'мука', 'вермишель'].iz());
            text = 'Пачка ' + pack.re + ' стоит ' + priceRub +
                '. Какое наибольшее количество пачек ' + pack.re + ' можно купить на ' + budgetRub + '?';
        }

        NAtask.setTask({
            text: text,
            answers: maxPacks,
            preference: [preference],
        });

        NAtask.modifiers.allDecimalsToStandard();
    }, 1000);
})();
//15245634
// ФИПИ, пачка печенья (preference pack): E8A142 A48CB5
// ФИПИ, сырок, «наибольшее число сырков» (preference curdNumber): 0CD03F 0ED488 19C852 1A75C8 22B212 2EDDFF 436C39 518D33 61D715 7149DB 919F66 95557C A01CCD
// ФИПИ, сырок, «наибольшее количество сырков» (preference curdQuantity): B053D2 BD02E8 C9524D
// ФИПИ, сырок, «наибольшее число таких сырков» (preference curdNumberSuch): 2C9ADB 4CBA3C EA36BD
// ФИПИ, сырок, «наибольшее количество таких сырков» (preference curdQuantitySuch): DF12FD
//zer00player
