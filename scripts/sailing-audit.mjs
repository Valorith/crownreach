// Pair the same flagship start, captains and seat order with the saved and current trade policy.
import { botPlan, createGame, resolve, seal } from '../engine.mjs'
import { random } from './soundings-audit.mjs'

for (const count of [2,6]) {
  for (const seed of [701,1921,4127]) {
    const totals = []
    for (const edition of ['prior','sailing','packet']) {
      const tally = { matches:0, deliveries:0, net:0, diversions:0, waits:0, tradeWins:0, otherWins:0, councils:0, tradeRenown:0, commissions:0, stamps:0 }
      const roll = random(seed)
      for (let trial=0; trial<12; trial++) {
        const styles = count===2 ? ['trade',trial%2 ? 'expansion' : 'discovery'] :
          ['trade','expansion','discovery','trade','discovery','expansion']
        const seats = styles.map((style,i)=>({name:'Pilot '+i, style, bot:true}))
        const order = seats.map((_,i)=>i)
        for (let i=count-1;i>0;i--) {
          const j=Math.floor(roll()*(i+1))
          ;[order[i],order[j]]=[order[j],order[i]]
        }
        const g=createGame(seats,trial%6,order,'soundings')
        if (edition==='prior') delete g.trade.sailingOrders
        if (edition!=='packet') delete g.trade.packetService
        while (!g.finished) {
          const plans=g.players.map((_,p)=>botPlan(g,p))
          plans.forEach((plan,p)=>{
            if (styles[p]==='trade') {
              tally.diversions+=Number(plan.some(o=>o.type==='divert'))
              tally.waits+=Number(plan.some(o=>o.type==='layover'))
            }
            seal(g,p,plan)
          })
          resolve(g)
        }
        for (const [p,ship] of g.trade.ships.entries()) if(styles[p]==='trade') {
          tally.commissions+=Number(ship.specialty==='packet')
          tally.stamps+=ship.packetCalls?.length ?? 0
          for (const bill of ship.ledger ?? []) {
            tally.deliveries++
            tally.net+=bill.gross-bill.paid
          }
        }
        for (const winner of g.finished.winners) {
          if (!styles[winner.p]) throw Error('Unrecognized winning seat')
          tally[styles[winner.p]==='trade' ? 'tradeWins' : 'otherWins'] += 1/g.finished.winners.length
        }
        tally.councils += Number(g.finished.winners.some(w=>w.reason==='Council of Renown'))
        tally.tradeRenown += g.players.filter((_,p)=>styles[p]==='trade').reduce((n,h)=>n+h.renown,0)
        tally.matches++
      }
      if (Math.abs(tally.tradeWins+tally.otherWins-tally.matches)>0.000001) throw Error('Unassigned result')
      totals.push(tally)
    }
    console.log(JSON.stringify({count,seed,prior:totals[0],sailing:totals[1],packet:totals[2]}))
  }
}
