/**
 * 统一入口：一个《如果》，两个模式。
 *
 *   #         → 小狮的一生（70 种结局）
 *   #copybook → 穿梭副本（50 段别人的人生）
 *
 * 两个模式共用同一套引擎/卡面；切换只换渲染函数，不刷新页面。
 */

import { renderStart, resumeLife, cleanupLife } from './life-app.js'
import { mountSanguo, unmountSanguo } from './card.js'
import cardTemplate from './templates/card.template.html'
import { renderHub, openInstance, simulateRandom, cleanupInstance } from './instance-app.js'

const sanguoStyles = (() => {
  const matched = cardTemplate.match(/<style>([\s\S]*?)<\/style>/i)
  const css = matched ? matched[1] : ''
  return css
    .replace(/:root\s*\{/g, ':host {')
    .replace(/html,\s*body\s*\{/g, ':host {')
    .replace(/\n\s*body\s*\{/g, '\n  :host {')
})()

let sanguoHost = null
let activeRoute = null

function closeSanguo() {
  unmountSanguo()
  if (sanguoHost !== null) {
    sanguoHost.remove()
    sanguoHost = null
  }
  if (document.body.style.overflow === 'hidden') {
    document.body.style.overflow = ''
  }
  const life = document.getElementById('app')
  if (life) life.style.display = ''
}

function cleanupAll() {
  cleanupLife()
  cleanupInstance()
  closeSanguo()
}

function syncHash(hash, push = true) {
  if (location.hash === hash) return
  try {
    if (push) history.pushState({ route: hash }, '', hash)
    else history.replaceState({ route: hash }, '', hash)
  } catch {
    location.hash = hash
  }
}

function openSanguo(push = true) {
  cleanupAll()
  activeRoute = 'sanguo'
  syncHash('#sanguo', push)
  const life = document.getElementById('app')
  if (life) life.style.display = 'none'
  const host = document.createElement('div')
  host.id = 'sanguo-host'
  host.style.cssText = 'display:block;min-height:100vh;background:#17130f'
  document.body.appendChild(host)
  const shadow = host.attachShadow({ mode: 'open' })
  const style = document.createElement('style')
  style.textContent = sanguoStyles
  shadow.appendChild(style)
  const root = document.createElement('div')
  root.id = 'app'
  shadow.appendChild(root)
  sanguoHost = host
  mountSanguo(root)
}

const routeOfHash = () => {
  const raw = location.hash.replace('#', '')
  if (raw === 'sanguo') return 'sanguo'
  if (raw === 'life') return 'life'
  return 'copybook'
}

function openCopybook(push = true) {
  cleanupAll()
  activeRoute = 'copybook'
  if (location.hash !== '' && location.hash !== '#copybook') {
    syncHash('#copybook', push)
  }
  renderHub()
}

function openLife(push = true) {
  cleanupAll()
  activeRoute = 'life'
  syncHash('#life', push)
  resumeLife()
}

function openCopybookWith(id, push = true) {
  cleanupAll()
  activeRoute = 'copybook'
  syncHash('#copybook', push)
  openInstance(id)
}

function openRandomSim(push = true) {
  cleanupAll()
  activeRoute = 'copybook'
  syncHash('#copybook', push)
  simulateRandom()
}

window.__openCopybook = () => openCopybook(true)
window.__openSanguo = () => openSanguo(true)
window.__simulateRandom = () => openRandomSim(true)
window.__openCopybookWith = (id) => openCopybookWith(id, true)
window.__openLife = () => openLife(true)

function handleLocationChange() {
  const next = routeOfHash()
  if (next === activeRoute) return
  if (next === 'sanguo') openSanguo(false)
  else if (next === 'life') openLife(false)
  else {
    cleanupAll()
    activeRoute = 'copybook'
    renderHub()
  }
}

window.addEventListener('popstate', handleLocationChange)
window.addEventListener('hashchange', handleLocationChange)

const initial = routeOfHash()
if (initial === 'sanguo') openSanguo(false)
else if (initial === 'life') openLife(false)
else {
  activeRoute = 'copybook'
  renderHub()
}
