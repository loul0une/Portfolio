import carte from './carte.json'
import { OBJETS, ouvrirJeu } from './donnees'
import type { Etat, creerScene as Creer } from './scene'

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)]
const borne = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const palier = (x: number, m = 0.22) => { const t = borne((x - m) / (1 - 2 * m)); return t * t * (3 - 2 * t) }


/* ---------- Les captures, dans l'ordre où l'écran les montre ---------- */
const CAPTURES = ['coloquito-accueil', 'coloquito-courses', 'coloquito-planning', 'fluxy-accueil', 'fluxy-dashboard', 'dungeons-accueil', 'dungeons-connexion', 'partie'].map((n) => `./captures/${n}.webp`)

/* ---------- Les points de vue, un ou plusieurs par arrêt ---------- */
/** recul et hauteur : cadrage sur écran étroit. */
type Vue = Etat & { recul: number; hauteur: number }
const vue = (v: Partial<Vue>): Vue => ({ pos: [0, 5, 18], cible: [0, 0, 0], dx: 0, dy: 0, ciel: 0, demonte: 0, image: 0, recul: 1.9, hauteur: 0.2, ...v })
const ecran = (image: number, ciel: number, cote = 1) => vue({ pos: [cote * -0.9, 3.0, 5.7], cible: [0, 1.6, -2.35], dx: 0.19 * cote, image, ciel, recul: 2.25 })
const OUVERT = vue({ pos: [15.4, 3.4, 5.2], cible: [6.1, 1.6, -0.5], dx: 0.21, ciel: 0.5, demonte: 1, image: 6, recul: 1.75 })
const VUES: Record<string, Vue[]> = {
  accueil: [vue({ pos: [-3.5, 6.4, 29], cible: [0.4, 0, -2], dx: 0.225, dy: 0.05, recul: 1.85, hauteur: -0.14 }), vue({ pos: [-2.4, 4.6, 13], cible: [0, 0.8, 0], dx: 0.04, ciel: 0.1, recul: 2.1, hauteur: -0.1 })],
  coloquito: [ecran(0, 0.2), ecran(1, 0.22), ecran(2, 0.24)],
  fluxy: [ecran(3, 0.28), ecran(4, 0.3)],
  dungeons: [ecran(5, 0.34), ecran(6, 0.36)],
  serveur: [vue({ pos: [13.5, 3.6, 8.2], cible: [5, 1.5, -0.4], dx: 0.18, ciel: 0.42, image: 6 }), OUVERT, { ...OUVERT, ciel: 0.52 }],
  portable: [vue({ pos: [-4.2, 3.4, 7.2], cible: [0, 1.15, -0.9], dx: 0.16, ciel: 0.6, recul: 2.1, image: 7 })],
  clavier: [vue({ pos: [0.9, 4.1, 6.9], cible: [0, 0.2, 2.2], dx: 0.17, ciel: 0.64, recul: 2, image: 7 })],
  souris: [vue({ pos: [0.4, 2.7, 6.4], cible: [2.75, 0.25, 2.2], dx: 0.17, ciel: 0.67, recul: 1.7, image: 7 })],
  casque: [vue({ pos: [-1.6, 2.6, 6.2], cible: [-4.2, 1.35, -1.2], dx: 0.16, ciel: 0.71, image: 7 })],
  jeux: [vue({ pos: [1.6, 3.2, 8.6], cible: [0.3, 1.0, 0], dx: 0.17, ciel: 0.75, recul: 1.9, image: 7 })],
  gouter: [vue({ pos: [-3.6, 4.4, 8.6], cible: [-4.75, 0.25, 1.5], dx: 0.23, ciel: 0.79, image: 7, recul: 2.1 })],
  contact: [vue({ pos: [-4.5, -1.5, -4.5], cible: [11, -0.6, -20], dx: 0.2, ciel: 1, image: 7, recul: 1.7, hauteur: 0.16 })],
}

type Arret = { y: number; vue: Vue; scene: number }

/** Branche les animations sur la page écrite par React. Renvoie la fonction de nettoyage. */
export function demarrer() {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches
  const fini = new AbortController()
  const ecoute = { signal: fini.signal }

  let arrets: Arret[] = []
  let vh = innerHeight
  const arretsDom = $$('[data-vues]')
  const vitrines = $$('.vitrine')
  /** Deux vitrines qui se suivent sans section pleine entre elles forment un seul plan-séquence. */
  const plans = vitrines.map((v, i) => (i && v.previousElementSibling === vitrines[i - 1] ? 1 : 0)).reduce<number[]>((t, suite, i) => [...t, suite ? t[i - 1] : i], [])

  function mesurer() {
    vh = innerHeight
    arrets = []
    for (const el of arretsDom) {
      const vues = VUES[el.dataset.vues!]
      const r = el.getBoundingClientRect()
      const haut = r.top + scrollY, course = Math.max(0, r.height - vh)
      vues.forEach((v, i) => arrets.push({ y: haut + ((i + 0.5) / vues.length) * course, vue: v, scene: plans[vitrines.indexOf(el.closest('.vitrine')!)] }))
    }
    // La première vue est celle du haut de page.
    if (arrets[0]) arrets[0].y = 0
  }

  const nombres = ['dx', 'dy', 'ciel', 'demonte', 'image'] as const
  function viser(y: number): Etat {
    let i = 0
    while (i < arrets.length - 2 && y > arrets[i + 1].y) i++
    const a = arrets[i], b = arrets[i + 1] ?? a
    const brut = borne((y - a.y) / Math.max(1, b.y - a.y))
    const k = a.scene === b.scene ? palier(brut) : brut < 0.5 ? 0 : 1
    const etroit = innerWidth / vh < 0.95
    const mix = (p: number, q: number) => p + (q - p) * k
    // Entre le téléphone et le 16:9, la caméra recule pour garder le sujet à côté du texte.
    const large = Math.max(1, 1.72 / (innerWidth / vh))
    const pos = (v: Vue) => { const r = etroit ? v.recul : large; return v.pos.map((c, j) => v.cible[j] + (c - v.cible[j]) * r) }
    const pa = pos(a.vue), pb = pos(b.vue)
    const e = { pos: pa.map((c, j) => mix(c, pb[j])), cible: a.vue.cible.map((c, j) => mix(c, b.vue.cible[j])) } as Etat
    for (const n of nombres) e[n] = mix(a.vue[n], b.vue[n])
    if (etroit) { e.dx = 0; e.dy = mix(a.vue.hauteur, b.vue.hauteur) }
    return e
  }

  /* ---------- Souris et clavier ---------- */
  /* Les objets de la scène se cliquent, sauf là où un texte ou un bouton les recouvre */
  const bulle = $('#bulle')
  let pointe: { x: number; y: number; cible: Element } | null = null
  const objetSous = (p: { x: number; y: number; cible: Element | null }) =>
    !scene || !p.cible?.closest('.vitrine') || p.cible.closest('.panneau, .titre-accueil, .fin') ? null : scene.designer((p.x / innerWidth) * 2 - 1, 1 - (p.y / innerHeight) * 2)
  addEventListener('click', (e) => {
    if (e.button !== 0) return
    const id = objetSous({ x: e.clientX, y: e.clientY, cible: e.target as Element })
    if (id === 'portable') ouvrirJeu()
    else if (id) window.open(OBJETS[id].url, '_blank', 'noopener,noreferrer')
  }, ecoute)
  function survoler() {
    const p = pointe && { ...pointe, cible: document.elementFromPoint(pointe.x, pointe.y) }
    const id = p && souris.active ? objetSous(p) : null
    document.documentElement.classList.toggle('sur-objet', !!id)
    if (id && p) {
      bulle.textContent = OBJETS[id].texte
      bulle.style.transform = `translate(${Math.min(p.x + 18, innerWidth - bulle.offsetWidth - 12)}px, ${Math.max(12, p.y - 46)}px)`
    }
  }

  const souris = { x: 0, y: 0, active: false }
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return
    souris.x = (e.clientX / innerWidth) * 2 - 1
    souris.y = 1 - (e.clientY / innerHeight) * 2
    souris.active = true
    pointe = { x: e.clientX, y: e.clientY, cible: e.target as Element }
  }, ecoute)
  document.documentElement.addEventListener('pointerleave', () => { souris.active = false }, ecoute)

  /* ---------- Carte : la galette-saucisse suit la route ---------- */
  const villes = carte.villes as unknown as Record<string, [number, number]>
  const route = $<SVGPathElement>('#route')
  const longueur = route.getTotalLength()
  route.style.strokeDasharray = `${longueur}`
  const titre = $('.titre-accueil')
  const voyageur = $<SVGGElement>('#voyageur')
  /** Part du trajet la plus proche de chaque ville. */
  const lieux = Object.fromEntries($$('[data-ville]').map((g) => {
    const [x, y] = villes[g.dataset.ville!]
    let part = 0, mieux = Infinity
    for (let i = 0; i <= 600; i++) { const p = route.getPointAtLength((longueur * i) / 600), d = Math.hypot(p.x - x, p.y - y); if (d < mieux) { mieux = d; part = i / 600 } }
    return [g.dataset.ville!, part]
  })) as Record<string, number>
  const etapes = $$('.etape')
  let trajet = 0

  function carteAuScroll(dt: number) {
    const milieu = vh * (innerWidth <= 900 ? 0.72 : 0.55)
    const c = etapes.map((e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2 })
    let i = 0
    while (i < c.length - 2 && milieu > c[i + 1]) i++
    const k = palier(borne((milieu - c[i]) / (c[i + 1] - c[i])), 0.2)
    const a = lieux[etapes[i].dataset.lieu!], b = lieux[etapes[i + 1].dataset.lieu!]
    const but = a + (b - a) * k
    trajet += (but - trajet) * (calme ? 1 : 1 - Math.exp(-dt * 7))
    const l = trajet * longueur
    const p = route.getPointAtLength(l), q = route.getPointAtLength(Math.min(longueur, l + 2)), p0 = route.getPointAtLength(Math.max(0, l - 2))
    const angle = (Math.atan2(q.y - p0.y, q.x - p0.x) * 180) / Math.PI
    voyageur.setAttribute('transform', `translate(${p.x} ${p.y - 34}) rotate(${angle * 0.35 + Math.sin(l / 14) * 5})`)
    route.style.strokeDashoffset = `${longueur - l}`
    const proche = milieu > (c[i] + c[i + 1]) / 2 ? i + 1 : i
    $$('[data-ville]').forEach((v) => v.classList.toggle('la', v.dataset.ville === etapes[proche].dataset.lieu))
  }

  /* ---------- Lignes du homelab ---------- */
  const lignes = $$('.ligne')
  function lignesAuScroll() {
    for (const l of lignes) {
      const r = l.getBoundingClientRect()
      const k = borne((vh * 0.86 - r.top) / (vh * 0.42 + r.height * 0.4))
      l.style.setProperty('--k', k.toFixed(4))
      const g = $$('.gare', l)
      g.forEach((s, i) => s.classList.toggle('passee', k >= (i / Math.max(1, g.length - 1)) * 0.98))
    }
  }

  /* ---------- Le beurre qui fond ---------- */
  const beurre = $('#beurre'), fondant = $('#fondant')
  function beurreAuScroll() {
    const r = fondant.parentElement!.getBoundingClientRect()
    const k = borne((vh * 0.3 - r.top) / (r.height - vh * 0.75))
    fondant.style.setProperty('--annee', String(Math.round(1979 + k * 66)))
  }

  /* ---------- Boucle ---------- */
  const etiquettes = $$('.piece')
  const zoneEtiquettes = $('#pieces')
  let actuel: Etat | null = null
  let dernier = 0
  let scene: ReturnType<typeof Creer> | null = null

  async function lancer3D() {
    try {
      const { creerScene } = await import('./scene')
      await document.fonts.load('64px Caprasimo')
      if (fini.signal.aborted) return null
      const s = creerScene($<HTMLCanvasElement>('#scene'), CAPTURES)
      document.documentElement.classList.add('avec-3d')
      addEventListener('keydown', (e) => { if (!document.documentElement.classList.contains('en-jeu')) s.clavier.touche(e.code, true) }, ecoute)
      addEventListener('keyup', (e) => s.clavier.touche(e.code, false), ecoute)
      return s
    } catch (e) {
      // Sans WebGL, les captures s'affichent directement dans les textes.
      console.warn('3D indisponible', e)
      document.documentElement.classList.add('sans-3d')
      return null
    }
  }

  function image(t: number) {
    const dt = Math.min(0.05, (t - dernier) / 1000 || 0.016)
    dernier = t
    const visible = (el: Element) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < vh }
    if (visible($('#parcours'))) carteAuScroll(dt)
    if (visible($('#lignes'))) lignesAuScroll()
    if (visible(beurre)) beurreAuScroll()
    const y = scrollY
    titre.style.opacity = String(borne(1.6 - (y / vh) * 2.6))

    if (scene) {
      zoneEtiquettes.style.opacity = '0'
      const but = viser(y)
      const vu = vitrines.some(visible)
      if (!vu || !actuel || calme) actuel = but
      else {
        const f = 1 - Math.exp(-dt * 7)
        actuel.pos = actuel.pos.map((c, i) => c + (but.pos[i] - c) * f)
        actuel.cible = actuel.cible.map((c, i) => c + (but.cible[i] - c) * f)
        for (const n of nombres) actuel[n] += (but[n] - actuel[n]) * f
      }
      if (vu && !document.documentElement.classList.contains('en-jeu')) {
        scene.dessiner(actuel, souris, t / 1000, dt, calme)
        survoler()
        const o = borne((actuel.demonte - 0.8) / 0.2) * (visible($('#serveur')) ? 1 : 0)
        zoneEtiquettes.style.opacity = String(o)
        if (o > 0) for (const el of etiquettes) {
          const p = scene.surEcran(el.dataset.piece!)
          el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`
        }
      }
    }
    if (!document.hidden && !fini.signal.aborted) requestAnimationFrame(image)
  }

  addEventListener('resize', () => { scene?.taille(); mesurer() }, ecoute)
  addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(image) }, ecoute)
  const taille = new ResizeObserver(mesurer)
  taille.observe(document.body)
  mesurer()
  lancer3D().then((s) => { if (fini.signal.aborted) return s?.liberer(); scene = s; mesurer(); requestAnimationFrame(image) })
  return () => { fini.abort(); taille.disconnect(); scene?.liberer() }
}
