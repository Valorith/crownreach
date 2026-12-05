const byId = id => document.getElementById(id)
const drawer = byId('captain-desk')
const rail = byId('desk-rail')
const title = byId('desk-title')
const pages = drawer.querySelector('.desk-pages')
let opener

function display(chapter) {
  for (const page of pages.children) page.hidden = page !== chapter
  title.textContent = rail.querySelector('[data-desk="' + chapter.dataset.chapter + '"]').textContent
}

// Every desk uses the original controls and handlers. Cross-desk links reveal their real target.
export function openDesk(target, trigger = document.activeElement) {
  const chapter = target.closest('[data-chapter]')
  if (!chapter) return
  const changed = chapter.hidden || !drawer.open
  display(chapter)
  if (!drawer.open) {
    opener = trigger
    drawer.showModal()
  }
  if (changed) pages.scrollTop = 0
  if (target === chapter) title.focus({preventScroll:true})
  else {
    if (!target.matches('button,input,select,textarea,a[href],summary,[tabindex]')) target.tabIndex = -1
    target.focus({preventScroll:true})
    target.scrollIntoView({block:'nearest',behavior:'instant'})
  }
}

export function closeDesk() {
  if (!drawer.open) return
  drawer.close()
  const back = opener?.isConnected && opener !== document.body && opener.getClientRects().length ? opener : rail.querySelector('button')
  back.focus({preventScroll:true})
}

rail.addEventListener('click', event => {
  const button = event.target.closest('[data-desk]')
  if (button) openDesk(byId('desk-' + button.dataset.desk), button)
})
drawer.querySelector('#desk-close').onclick = closeDesk
drawer.addEventListener('cancel', event => { event.preventDefault(); closeDesk() })
drawer.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]')
  if (link) {
    const target = byId(link.hash.slice(1))
    if (target?.closest('[data-chapter]')) { event.preventDefault(); openDesk(target) }
  }
})
