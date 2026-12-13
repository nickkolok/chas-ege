  (function () {
    retryWhileError(function () {
        'use strict';
        
        let key = '245171';
		let preference = ['sin', 'cos'];
		let rand = getSelectedPreferenceFromList(key, preference);
        
        let base = sl(2, 3);
        let sqrt1 = base.pow(sl(1, 5));
        let sqrt2 = base.pow(sl(1, 5));
        let frac = [[1, 7, 13].iz(), [8, 12].iz()];

        NAtask.setEvaluationTask({
            expr: ['sqrt(' + sqrt2 + ')', 'sqrt(' + sqrt1 + ')' + ['sin', 'cos'][rand] + 'pow((' + frac[0] + 'pi)/(' + frac[1] + '),2)'].joinPlusMinus(),
            //forbiddenAnswers: [0],
            authors: ['Суматохина Александра'],
            preference: preference,
        });
        let task = NAtask.getTask();
        for (let radicand of [sqrt1, sqrt2]) {
            task.text = task.text.split('\\sqrt{' + radicand + '}').join(radicand.texsqrt(true));
        }
        task.text = task.text.replace('выражения:$', 'выражения $');
        NAtask.setTask(task);
    }, 10000);
})();
//245171 282685 509921 509992 519536 525113 525134 282607 282609 282611 282613 282615 282617 282619 282621 282623 282625 282627 282629 282631 282633 282635 282637 282639 282641 282643 282645 282647 282649 282651 282653 282655 282657 282659 282661 282663 282665 282667 282669 282671 282673 282675 282677 282679 282681 245172: 282761 282765 510824 526009 282687 282689 282691 282693 282695 282697 282699 282701 282703 282705 282707 282711 282713 282715 282717 282719 282721 282723 282725 282727 282729 282731 282733 282735 282737 282739 282741 282743 282745 282747 282749 282751 282753 282755 282757 282759 282763
