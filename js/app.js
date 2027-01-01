'use strict';
// ───────── 4단계: 설치한 앱에서만 필요한 것 ─────────
const IN_APP = !!window.NARU_APP;
/** 뒤로 단추: 닫을 것이 있으면 닫고 true, 없으면 false (앱이 뒤로 물러난다) */
window.naruBack = () => { if (!$('chat').hidden) { chatOpen(false); return true; } if (panelOpen) { if (running && $('x')) $('x').click(); else running ? closePanel() : closeTitlePanel(); return true; } if (running && routing) { routing = null; return true; } if (running && mode !== 'hand') { setMode('hand'); return true; } if (running) save(); return false; };
document.addEventListener('visibilitychange', () => { if (AC) (document.hidden ? AC.suspend() : AC.resume()).catch(() => {}); });
/** 설치한 뒤에 서버가 열려도 다시 설치하지 않도록, 서버 주소만 저장소에서 읽어 온다. 코드는 실행하지 않는다 */
const readOnline = t => { const o = {}; for (const k of Object.keys(ONLINE)) { const m = new RegExp(`^\\s*${k}:\\s*(['"])([\\w.:/-]*)\\1`, 'm').exec(t); o[k] = m ? m[2] : ''; } return o.apiKey && /^https:\/\/[\w-]+(\.[\w-]+)?\.(firebaseio\.com|firebasedatabase\.app)\/?$/.test(o.databaseURL) ? o : null; };
if (IN_APP && !srvOn()) fetch('https://raw.githubusercontent.com/kdh61313-chico/naru-island/main/js/config.js', { cache: 'no-store' }).then(r => (r.ok ? r.text() : '')).then(t => { const o = readOnline(t); if (o) { if (Net.state !== 'off') netStop(); Object.assign(ONLINE, o); netGoals(); if (running && S.online) netStart(); } }).catch(() => {});
if (!IN_APP && 'serviceWorker' in navigator && (location.hostname.endsWith('.github.io') || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
