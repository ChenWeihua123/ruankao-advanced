function promoDraw(){
 const dispatch={hook:fpHook,desk:fpDeskAtNight,welcome:fpWelcome,routes:fpRoutes,lab:fpLab,race:fpRunRace,cutOne:fpFirstMove,cutTwo:fpFirstMove,tie:fpTie,common:fpCommon,save:fpCheaper,budget:fpBudget,memo:fpMemo,reel:fpSearch,bookmark:fpBookmark,library:fpTwoTasks,course:fpBooks,syllabus:fpOutline,clinic:fpEarnedValues,ev:fpEarnedValues,retry:fpMistake,change:fpLibraryChange,evidence:fpEvidence,process:fpProcess,performance:fpQueue,paper:fpProjectCard,draft:fpDraft,exam:fpWhole,seat:fpLastSeat,flow:fpBorrowFlow,print:fpPaperMark,plan:fpPlan,backup:fpBackup,return:fpReturn};
 const fn=dispatch[part.scene];
 if(fn)fn();else throw Error('no promo sequence '+part.scene);
}
