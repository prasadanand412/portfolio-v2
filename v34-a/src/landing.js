/* Shared entry sequence for v34-a / b / c. */
export function initLanding(version) {
  const landing = document.getElementById('landing')
  const btn = document.getElementById('landing-enter')
  if (!landing || !btn) return

  const KEY = `v34-${version}-landing`
  let seen = false
  try { seen = sessionStorage.getItem(KEY) === '1' } catch (e) { /* noop */ }
  if (seen) {
    landing.remove()
    document.body.classList.add('landed')
    return
  }

  let entered = false
  function enter() {
    if (entered) return
    entered = true
    try { sessionStorage.setItem(KEY, '1') } catch (e) { /* noop */ }
    landing.classList.add('entered')
    document.body.classList.add('landed')
    window.dispatchEvent(new CustomEvent('landing:enter', { detail: { version } }))
    setTimeout(() => landing.remove(), 1200)
  }

  btn.addEventListener('click', enter)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !entered) { e.preventDefault(); enter() }
  })

  const count = landing.querySelector('.landing-count')
  if (count) {
    let n = 1
    const timer = setInterval(() => {
      if (entered) { clearInterval(timer); return }
      n = n >= 9 ? 1 : n + 1
      count.textContent = `${String(n).padStart(2, '0')} — 09`
    }, 420)
  }
}
