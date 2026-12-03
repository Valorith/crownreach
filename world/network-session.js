// Reads reconcile the displayed chart. Failed writes must never enter a retry queue.
let offline=false,uncertain=false,revision=0
const panel=()=>document.getElementById('world-contact')
function lost(write=false){
  offline=true;uncertain||=write;revision++
  const box=panel()
  document.body.classList.toggle('world-unread',connection.lastTide==null)
  document.body.classList.toggle('world-unconfirmed',uncertain)
  box.hidden=false
  box.querySelector('strong').textContent='Shared world unavailable'
  box.querySelector('span').textContent=uncertain?'An action may have reached the world. Reconnect to check your charter.':
    connection.lastTide==null?'Reconnect to open your charter.':'Showing tide '+connection.lastTide+'. Filing is paused.'
}
export const connection={
  lastTide:null,
  get revision(){return revision},
  get offline(){return offline},
  listen(refresh){
    const retry=panel().querySelector('button')
    retry.onclick=refresh
    window.addEventListener('offline',()=>lost())
    window.addEventListener('online',()=>{if(offline&&!document.hidden)refresh()})
    if(!navigator.onLine)lost()
  },
  ready(view){
    this.lastTide=view.tide
    if(!offline)return
    const box=panel(),restoreFocus=box.contains(document.activeElement)
    document.body.classList.remove('world-unread','world-unconfirmed')
    box.hidden=true;offline=uncertain=false
    if(restoreFocus){
      const target=['deck-name','deck-found','deck-nav','logbook-title']
        .map(id=>document.getElementById(id)).find(el=>el?.textContent&&el.getClientRects().length)
      target?.focus({preventScroll:true})
    }
  }
}
export async function call(url,body) {
  if(body&&offline)throw Error('Reconnect and check your charter before filing.')
  let result,data
  try{
    const options=body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}
    result=await fetch(url,{...options,signal:AbortSignal.timeout(15000)})
    if(result.status===401&&document.getElementById('account-charter')){
      location.replace('/');throw Error('Your sign-in has expired.')
    }
    if(result.status>=500)throw Error('The shared world is unavailable.')
    data=await result.json()
  }catch(error){
    if(result?.status===401)throw error
    lost(Boolean(body))
    throw Error(body?'Filing unconfirmed.':'Waiting for the shared world.')
  }
  if(!result.ok)throw Error(data.error||'The chart could not be read.')
  return data
}
