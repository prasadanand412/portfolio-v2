/* ---------------------------------------------------------------------------
   main.js — page behaviour (theme, typing, filters, scroll state, live commit
   stamp) plus bootstrapping the three.js scene.
   --------------------------------------------------------------------------- */

import { createScene } from './scene.js'

const root = document.documentElement
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// -- theme --------------------------------------------------------------------
// The initial palette is resolved by the inline script in <head> (that script
// is CSP-pinned, so it must not change). Here we only handle the toggle and
// later OS changes, then tell the 3D scene to repaint itself.
const themeBtn = document.getElementById('themeToggle')
const osLight = window.matchMedia('(prefers-color-scheme: light)')

function savedTheme() {
  try {
    const v = localStorage.getItem('theme')
    return v === 'light' || v === 'dark' ? v : null
  } catch (e) {
    return null
  }
}

const scene = createScene(document.getElementById('scene'))

function applyTheme(theme) {
  root.dataset.theme = theme
  if (themeBtn) {
    const isLight = theme === 'light'
    themeBtn.textContent = isLight ? '☼ light' : '◐ dark'
    themeBtn.setAttribute('aria-pressed', String(isLight))
    themeBtn.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme')
  }
  scene.setTheme(theme)
}

applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark')

if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light'
    try { localStorage.setItem('theme', next) } catch (e) { /* non-fatal */ }
    applyTheme(next)
  })
}

function followOS(e) {
  if (savedTheme()) return
  applyTheme(e.matches ? 'light' : 'dark')
}
if (osLight.addEventListener) osLight.addEventListener('change', followOS)
else if (osLight.addListener) osLight.addListener(followOS)

// -- reveal on scroll ---------------------------------------------------------
const revealables = document.querySelectorAll('.reveal')
if ('IntersectionObserver' in window && !reduced) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in')
        io.unobserve(entry.target)
      }
    })
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
  revealables.forEach((el) => io.observe(el))
} else {
  revealables.forEach((el) => el.classList.add('in'))
}

// -- hero terminal typing -----------------------------------------------------
const typingEl = document.getElementById('typing')
if (typingEl) {
  const lines = [
    'import prasad from "github.com/prasadanand412"',
    'model = RetrievalPipeline(grounded=True)',
    'trace.backtrace(spill_mask, wind, current)',
    'status = "open to collaborations"',
  ]
  if (reduced) {
    typingEl.textContent = lines[0]
  } else {
    let li = 0
    let ci = 0
    let deleting = false
    const tick = () => {
      const line = lines[li]
      if (!deleting) {
        ci++
        typingEl.textContent = line.slice(0, ci)
        if (ci === line.length) {
          deleting = true
          setTimeout(tick, 1900)
          return
        }
      } else {
        ci--
        typingEl.textContent = line.slice(0, ci)
        if (ci === 0) {
          deleting = false
          li = (li + 1) % lines.length
          setTimeout(tick, 320)
          return
        }
      }
      setTimeout(tick, deleting ? 28 : 52)
    }
    setTimeout(tick, 500)
  }
}

// -- project filter -----------------------------------------------------------
const filters = document.querySelectorAll('.filter-btn')
const projects = document.querySelectorAll('.project')
filters.forEach((filter) => {
  filter.addEventListener('click', () => {
    filters.forEach((f) => {
      f.classList.remove('active')
      f.setAttribute('aria-selected', 'false')
    })
    filter.classList.add('active')
    filter.setAttribute('aria-selected', 'true')

    const tag = filter.dataset.filter
    projects.forEach((project) => {
      const tags = (project.dataset.tags || '').split(' ')
      const show = tag === 'all' || tags.indexOf(tag) !== -1
      project.hidden = !show
      if (show) {
        project.animate(
          [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
          { duration: reduced ? 0 : 320, easing: 'ease-out' }
        )
      }
    })
  })
})

// -- nav active state ---------------------------------------------------------
const navLinks = document.querySelectorAll('.nav a')
const sectionIds = ['work', 'about', 'skills', 'experience', 'projects', 'contact']
const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean)

function updateNav() {
  const y = window.scrollY + Math.min(160, window.innerHeight * 0.3)
  let active = sections[0] && sections[0].id
  sections.forEach((s) => {
    if (s.offsetTop <= y) active = s.id
  })
  navLinks.forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === `#${active}`)
  })
  document.body.classList.toggle('scrolled', window.scrollY > 24)
}
window.addEventListener('scroll', updateNav, { passive: true })
updateNav()

// -- live last-commit stamp ---------------------------------------------------
// Reads public GitHub data so a commit to any public repo refreshes the stamp
// on load, on tab focus, and every five minutes. Falls back to the events feed
// and the site repo; the em-dash stays if GitHub is unreachable.
const commitEl = document.getElementById('last-commit')
const GITHUB_USER = 'prasadanand412'
const SITE_REPO = 'prasadanand412/portfolio-v2'
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
let commitFetchedAt = 0

function githubJSON(path) {
  return fetch(`https://api.github.com${path}`, {
    headers: { Accept: 'application/vnd.github+json' },
    cache: 'no-store',
  }).then((r) => {
    if (!r.ok) throw new Error(`github ${r.status}`)
    return r.json()
  })
}

function timeAgo(iso) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`
  if (mins < 43200) return `${Math.round(mins / 1440)}d ago`
  return `${Math.round(mins / 43200)}mo ago`
}

function renderCommit(iso, label) {
  if (!commitEl || !iso) return
  const d = new Date(iso)
  if (isNaN(d.getTime())) return
  const exact = `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ` +
    d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  commitEl.textContent = `${timeAgo(iso)} · ${label}`
  commitEl.title = `Last commit: ${exact} (${label})`
}

function loadCommit() {
  if (!commitEl || !window.fetch) return
  commitFetchedAt = Date.now()
  githubJSON(
    `/search/commits?q=author:${GITHUB_USER}&sort=committer-date&order=desc&per_page=1&_=${Date.now()}`
  )
    .then((data) => {
      const item = data && data.items && data.items[0]
      const c = item && item.commit
      const iso = c && ((c.committer && c.committer.date) || (c.author && c.author.date))
      if (!iso) throw new Error('no public commits')
      const repo = item.repository && item.repository.full_name
        ? item.repository.full_name.split('/').pop()
        : 'main'
      renderCommit(iso, repo)
    })
    .catch(() => githubJSON(`/users/${GITHUB_USER}/events/public?per_page=100&_=${Date.now()}`))
    .then((events) => {
      const push = (events || []).find((e) => e.type === 'PushEvent' && e.created_at)
      if (!push) throw new Error('no public push events')
      const repo = push.repo && push.repo.name ? push.repo.name.split('/').pop() : 'main'
      renderCommit(push.created_at, repo)
    })
    .catch(() => githubJSON(`/repos/${SITE_REPO}/commits?per_page=1&_=${Date.now()}`))
    .then((data) => {
      const c = data && data[0] && data[0].commit
      const iso = c && ((c.committer && c.committer.date) || (c.author && c.author.date))
      if (!iso) throw new Error('no repo commits')
      renderCommit(iso, 'main')
    })
    .catch(() => { /* leave the em-dash in place */ })
}

if (commitEl && window.fetch) {
  loadCommit()
  setInterval(() => {
    if (!document.hidden) loadCommit()
  }, 5 * 60 * 1000)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - commitFetchedAt > 60000) loadCommit()
  })
}
