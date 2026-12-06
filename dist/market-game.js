export const MARKET_ROUNDS=[
 {customer:'Une mère de famille',order:'2 tomates et 1 plantain',total:450,payment:500,options:[0,50,100]},
 {customer:'Un étudiant',order:'1 mangue et 2 plantains',total:650,payment:1000,options:[250,350,450]},
 {customer:'Un voisin',order:'3 tomates et 1 mangue',total:600,payment:1000,options:[300,400,500]}
];
export function newMarketGame(){return {index:0,correct:0,revenue:0};}
export function serveMarketCustomer(game,change){const round=MARKET_ROUNDS[game.index];if(!round||!round.options.includes(change))return null;const correct=change===round.payment-round.total;return {index:game.index+1,correct:game.correct+Number(correct),revenue:game.revenue+(correct?round.total:0),lastCorrect:correct};}
export function finishMarket(state,sector,day,game){if(game.index!==MARKET_ROUNDS.length||!Number.isInteger(day)||day<1)return null;state.marketDays??={};if(state.marketDays[sector]===day)return null;state.marketDays[sector]=day;const reward=game.correct*150;state.money+=reward;state.respect+=game.correct===MARKET_ROUNDS.length?2:0;return {reward,correct:game.correct,revenue:game.revenue};}
