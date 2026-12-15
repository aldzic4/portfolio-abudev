// Ilustracija neba prema dobu dana, izračunata iz današnjih vaktova.
// Vraća čist SVG string – radi i u popupu (Vue v-html) i u content scriptu (Shadow DOM).

const MIN = 60000

/**
 * Faze neba. `text` = boja teksta preko neba, `stars` = gustina zvijezda (0–1).
 */
const PHASES = {
  night:     { stops: ['#070b1f', '#111a3f', '#1d2a5c'], text: 'light', stars: 1, moon: true },
  dawn:      { stops: ['#141b45', '#4b3f7c', '#c9798a', '#f3b48a'], text: 'light', stars: 0.35, glow: '#f7b98a' },
  sunrise:   { stops: ['#34589e', '#7f84bd', '#e3a287', '#f6c896'], text: 'light', sun: '#ffd27a' },
  day:       { stops: ['#1f6fd1', '#4a93e6', '#8cc2f2'], text: 'light', sun: '#fff3c4', clouds: true },
  afternoon: { stops: ['#245cb0', '#5a8fd0', '#d9b680'], text: 'light', sun: '#ffd98a', clouds: true },
  sunset:    { stops: ['#232257', '#7a3a78', '#d9596a', '#f79a55'], text: 'light', sun: '#ff9a4d', glow: '#ff8a4d' },
  dusk:      { stops: ['#0c1033', '#2b2462', '#6b3d78'], text: 'light', stars: 0.6, moon: true },
}

/**
 * Određuje fazu neba i položaj sunca na osnovu današnjih vaktova.
 * @param {Array} list – stavke iz prayersForDate (imaju .key i .at)
 */
export function skyState(list, now = Date.now()) {
  const t = Object.fromEntries((list ?? []).map((p) => [p.key, p.at]))
  if (!t.fajr || !t.sunrise || !t.maghrib || !t.isha) return { phase: 'day', sun: 0.5 }

  let phase
  if (now < t.fajr) phase = 'night'
  else if (now < t.sunrise) phase = 'dawn'
  else if (now < t.sunrise + 60 * MIN) phase = 'sunrise'
  else if (now < (t.asr ?? t.maghrib - 120 * MIN)) phase = 'day'
  else if (now < t.maghrib - 40 * MIN) phase = 'afternoon'
  else if (now < t.maghrib + 15 * MIN) phase = 'sunset'
  else if (now < t.isha) phase = 'dusk'
  else phase = 'night'

  // 0 = izlazak, 1 = zalazak
  const sun = Math.min(1.05, Math.max(-0.05, (now - t.sunrise) / (t.maghrib - t.sunrise)))
  return { phase, sun }
}

// deterministički "random" da zvijezde ne skaču pri svakom renderu
function rng(seed) {
  let s = seed >>> 0
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32)
}

/**
 * @param {object} o
 * @param {number} o.w, o.h   – viewBox
 * @param {string} o.phase
 * @param {number} o.sun      – 0..1 položaj sunca na luku
 * @param {string} o.id       – prefiks za id-eve (jedinstven po instanci)
 * @param {boolean} o.scenery – brda i minaret (za veće prikaze)
 */
export function skySVG({ w = 240, h = 56, phase = 'day', sun = 0.5, id = 'sky', scenery = false, compact = false, bare = false }) {
  // bare = samo nebo, rijetke zvijezde i brda (pozadine za promo slike)
  // compact = pilula: sunce/mjesec stoje lijevo kao "ikona", tekst je desno
  const P = PHASES[phase] ?? PHASES.day
  const g = `${id}-g`
  const stops = P.stops
    .map((c, i) => `<stop offset="${(i / (P.stops.length - 1)).toFixed(2)}" stop-color="${c}"/>`)
    .join('')

  const horizon = h * (scenery ? 0.82 : 0.95)
  let layers = ''

  // sjaj na horizontu (zora, zalazak)
  if (P.glow && !bare) {
    // u pilili sjaj dolazi s lijeve strane, iza ikone
    layers += `<ellipse cx="${compact ? h * 0.5 : w * (phase === 'dawn' ? 0.22 : 0.78)}" cy="${horizon}" rx="${w * 0.55}" ry="${h * 0.55}" fill="url(#${id}-glow)"/>`
  }

  // zvijezde
  if (P.stars) {
    const r = rng(7)
    const n = Math.round(((compact ? h * 1.6 : w) * h) / (compact ? 140 : bare ? 2600 : 260) * P.stars)
    for (let i = 0; i < n; i++) {
      // u pilili zvijezde samo lijevo, oko mjeseca – tekst desno ostaje čist
      const x = r() * (compact ? h * 1.6 : w)
      const y = r() * horizon * 0.85
      const size = r() < 0.12 ? 1.3 : 0.7 + r() * 0.4
      const delay = (r() * 4).toFixed(2)
      layers += `<circle class="star" style="animation-delay:${delay}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${size.toFixed(2)}" fill="#fff" opacity="${(0.45 + r() * 0.5).toFixed(2)}"/>`
    }
  }

  // mjesec (polumjesec)
  if (P.moon && !bare) {
    const mr = compact ? h * 0.2 : Math.max(7, h * 0.17)
    // u zaglavlju: desno-sredina, ispod dugmadi a iznad vremena
    const mx = compact ? h * 0.52 : w * 0.8
    const my = compact ? h * 0.48 : h * (scenery ? 0.47 : 0.32)
    layers += `
      <circle cx="${mx}" cy="${my}" r="${mr * 2.4}" fill="url(#${id}-moonglow)"/>
      <mask id="${id}-crescent"><rect width="${w}" height="${h}" fill="#fff"/>
        <circle cx="${mx + mr * 0.45}" cy="${my - mr * 0.25}" r="${mr * 0.92}" fill="#000"/></mask>
      <circle cx="${mx}" cy="${my}" r="${mr}" fill="#fbf3d5" mask="url(#${id}-crescent)"/>`
  }

  // sunce po luku
  if (P.sun && !bare) {
    const low = phase === 'sunset' || phase === 'sunrise'
    const sr = compact ? h * 0.2 : Math.max(8, h * (low ? 0.22 : 0.17))
    const arc = Math.sin(Math.PI * Math.min(1, Math.max(0, sun)))
    const x = compact ? h * 0.52 : w * (0.08 + 0.84 * sun)
    const y = compact
      ? h * (low ? 0.62 : 0.5)
      : horizon - arc * (horizon - sr * 1.6) + (low ? sr * 0.15 : 0)
    layers += `
      <circle cx="${x}" cy="${y}" r="${sr * 3.2}" fill="url(#${id}-sunglow)"/>
      <circle cx="${x}" cy="${y}" r="${sr}" fill="${P.sun}"/>`
  }

  // oblaci
  if (P.clouds && !bare) {
    const cloud = (cx, cy, s, o) => `
      <g opacity="${o}" fill="#fff">
        <ellipse cx="${cx}" cy="${cy}" rx="${18 * s}" ry="${6 * s}"/>
        <ellipse cx="${cx - 7 * s}" cy="${cy - 4 * s}" rx="${8 * s}" ry="${6 * s}"/>
        <ellipse cx="${cx + 5 * s}" cy="${cy - 6 * s}" rx="${10 * s}" ry="${8 * s}"/>
      </g>`
    const s = h / 56
    if (!compact) layers += cloud(w * 0.28, h * 0.4, s, 0.35) + cloud(w * 0.86, h * 0.28, s * 0.7, 0.28)
  }

  // brda + minaret
  if (scenery) {
    const dark = phase === 'day' || phase === 'afternoon' || phase === 'sunrise' ? 'rgba(12,40,60,.30)' : 'rgba(4,6,20,.55)'
    const darker = phase === 'day' || phase === 'afternoon' || phase === 'sunrise' ? 'rgba(10,30,45,.45)' : 'rgba(2,3,12,.75)'
    layers += `
      <path d="M0 ${h * 0.78} C ${w * 0.18} ${h * 0.66}, ${w * 0.35} ${h * 0.74}, ${w * 0.5} ${h * 0.72}
               S ${w * 0.8} ${h * 0.64}, ${w} ${h * 0.74} L ${w} ${h} L 0 ${h} Z" fill="${dark}"/>
      <path d="M0 ${h * 0.88} C ${w * 0.25} ${h * 0.8}, ${w * 0.55} ${h * 0.9}, ${w * 0.75} ${h * 0.84}
               S ${w * 0.95} ${h * 0.82}, ${w} ${h * 0.85} L ${w} ${h} L 0 ${h} Z" fill="${darker}"/>
      ${bare ? '' : minaret(w * 0.6, h * 0.84, h * 0.36, darker)}`
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient>
      <radialGradient id="${id}-sunglow"><stop offset="0" stop-color="${P.sun ?? '#fff'}" stop-opacity=".55"/><stop offset="1" stop-color="${P.sun ?? '#fff'}" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}-moonglow"><stop offset="0" stop-color="#fdf6dc" stop-opacity=".28"/><stop offset="1" stop-color="#fdf6dc" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}-glow"><stop offset="0" stop-color="${P.glow ?? '#fff'}" stop-opacity=".7"/><stop offset="1" stop-color="${P.glow ?? '#fff'}" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#${g})"/>
    ${layers}
  </svg>`
}

function minaret(x, base, height, fill) {
  const bw = height * 0.11 // širina tornja
  const top = base - height
  return `<g fill="${fill}">
    <rect x="${x - bw / 2}" y="${top + height * 0.28}" width="${bw}" height="${height * 0.72}"/>
    <rect x="${x - bw * 0.85}" y="${top + height * 0.42}" width="${bw * 1.7}" height="${height * 0.05}" rx="1"/>
    <path d="M ${x - bw / 2} ${top + height * 0.28} L ${x} ${top} L ${x + bw / 2} ${top + height * 0.28} Z"/>
    <path d="M ${x + bw * 1.6} ${base} L ${x + bw * 1.6} ${base - height * 0.3}
             Q ${x + bw * 4.2} ${base - height * 0.62} ${x + bw * 6.8} ${base - height * 0.3}
             L ${x + bw * 6.8} ${base} Z"/>
  </g>`
}

/** CSS za treperenje zvijezda (ubaciti jednom gdje se crta nebo). */
export const SKY_CSS = `
.star { animation: vk-twinkle 4s ease-in-out infinite; }
@keyframes vk-twinkle { 0%,100% { opacity: .9 } 50% { opacity: .25 } }
@media (prefers-reduced-motion: reduce) { .star { animation: none; } }
`

export const PHASE_LABELS = {
  night: 'Noć', dawn: 'Zora', sunrise: 'Izlazak sunca', day: 'Dan',
  afternoon: 'Popodne', sunset: 'Zalazak', dusk: 'Sumrak',
}
