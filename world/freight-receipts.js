// Each receiving works keeps one paid slip per captain. Old worlds may only have the live receipt.
function recipient(r){
  return r?.result==='delivered'?(r.course==='pans'?'fennec':r.at==='loft'||r.course==='seine'?'loft':'winch'):null
}
export function retainDelivery(trader,receipt){
  const site=recipient(receipt)
  if(!site)return
  const book=trader.paidFreight??={}
  if(!book[site]||book[site].tide<receipt.tide)book[site]=receipt
}
export function lastDelivery(trader,site){
  if(!trader||!['loft','winch','fennec'].includes(site))return null
  let latest=trader.paidFreight?.[site]??null
  for(const r of [trader.winterReceipt,trader.reedReceipt]){
    if(recipient(r)===site&&(!latest||r.tide>latest.tide))latest=r
  }
  return latest
}
