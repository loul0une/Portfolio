import * as THREE from 'three'
import { creerGaletteSaucisse, creerKouign } from './objets/bretagne'
import { alea, boite, cylindre, maille, mat, toile } from './objets/outils'

export type Tableau = { score: number; temps: number; charge: number; recharge: boolean; serie: number }
export type Bilan = { score: number; precision: number; meilleure: number }
type Rappels = { tableau(t: Tableau): void; message(texte: string, x: number, y: number, mauvais?: boolean): void; fin(b: Bilan): void }

const DUREE = 45
const CHARGEUR = 12
/** Postes : position debout, sens de sortie (h : monte, g/d : glisse) et taille. */
const POSTES: { p: [number, number, number]; s: 'h' | 'g' | 'd'; t?: number }[] = [
  { p: [-5.6, 2.4, -11], s: 'h', t: 1.15 }, { p: [-3.4, 1.45, -8.6], s: 'h' }, { p: [5.2, 2.35, -10], s: 'h', t: 1.15 }, { p: [3.1, 1.4, -7.8], s: 'h' },
  { p: [-0.8, 1.5, -20.5], s: 'g', t: 1.35 }, { p: [0.9, 1.6, -23], s: 'd', t: 1.4 }, { p: [-7.4, 5.2, -15.6], s: 'h', t: 1.15 }, { p: [7.5, 5.2, -14.6], s: 'h', t: 1.15 },
  { p: [0, 6.6, -17.6], s: 'h', t: 1.15 }, { p: [-2.7, 6.6, -17.6], s: 'h', t: 1.15 }, { p: [7.0, 1.35, -14.2], s: 'd' }, { p: [-8.0, 1.35, -13.4], s: 'g' },
]

export function creerJeu(canvas: HTMLCanvasElement, rappels: Rappels, calme: boolean) {
  const rendu = new THREE.WebGLRenderer({ canvas, antialias: true })
  rendu.shadowMap.enabled = true
  rendu.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x8fcbe6)
  scene.fog = new THREE.Fog(0xf3ddb0, 22, 70)
  const camera = new THREE.PerspectiveCamera(58, 1, 0.05, 120)
  camera.position.set(0, 1.75, 0.6)
  scene.add(camera, new THREE.HemisphereLight(0xdff2ff, 0xd9a566, 1.5))
  const soleil = new THREE.DirectionalLight(0xfff0cf, 2.7)
  soleil.position.set(-9, 17, 3)
  soleil.target.position.set(1, 0, -12)
  soleil.castShadow = true
  soleil.shadow.mapSize.set(2048, 2048)
  soleil.shadow.normalBias = 0.04
  Object.assign(soleil.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 })
  scene.add(soleil, soleil.target)

  /* ---------- Décor : une ruelle de sable, dessinée pour ce site ---------- */
  const pierre = (l: number, graine: number) => {
    const t = toile(512, 512, (c) => {
      const r = alea(graine)
      c.fillStyle = `hsl(36 42% ${l - 12}%)`; c.fillRect(0, 0, 512, 512)
      for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) {
        c.fillStyle = `hsl(${34 + r() * 6} ${44 + r() * 14}% ${l - 4 + r() * 8}%)`
        c.fillRect(x * 128 + (y % 2) * 64 + 2, y * 64 + 2, 124, 60)
      }
      for (let i = 0; i < 700; i++) { c.fillStyle = r() > 0.5 ? 'rgba(120,80,40,.1)' : 'rgba(255,240,200,.14)'; c.fillRect(r() * 512, r() * 512, 2 + r() * 9, 2 + r() * 4) }
    })
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    return t
  }
  const pierres = [pierre(74, 2), pierre(68, 5)]
  const mur = (w: number, h: number, d: number, x: number, y: number, z: number, k = 0) => {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, n = g.attributes.normal, p = g.attributes.position
    for (let i = 0; i < uv.count; i++) {
      const a = Math.abs(n.getX(i)) > 0.5 ? p.getZ(i) + z : p.getX(i) + x, b = Math.abs(n.getY(i)) > 0.5 ? p.getZ(i) + z : p.getY(i) + y
      uv.setXY(i, a / 3.2, b / 3.2)
    }
    const m = maille(g, mat(0xffffff, { map: pierres[k], roughness: 1 }), x, y, z)
    scene.add(m)
    return m
  }
  const sol = maille(new THREE.PlaneGeometry(60, 70), mat(0xe2b877, { roughness: 1 }), 0, 0, -20)
  sol.rotation.x = -Math.PI / 2
  scene.add(sol)
  mur(3, 6.6, 26, -11.4, 3.3, -8); mur(3, 6.6, 26, 11.4, 3.3, -8, 1)
  mur(4.4, 4.6, 2, -8, 2.3, -16.6, 1); mur(4.4, 4.6, 2, 8.2, 2.3, -15.6)
  // Porche central, percé d'une arche
  const f = new THREE.Shape()
  f.moveTo(-6, 0); f.lineTo(-6, 5.7); f.lineTo(6, 5.7); f.lineTo(6, 0); f.lineTo(2.1, 0); f.lineTo(2.1, 2.5); f.absarc(0, 2.5, 2.1, 0, Math.PI, false); f.lineTo(-2.1, 0)
  const g = new THREE.ExtrudeGeometry(f, { depth: 1.6, bevelEnabled: false, curveSegments: 24 })
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3.2, uv.getY(i) / 3.2)
  scene.add(maille(g, mat(0xffffff, { map: pierres[0], roughness: 1 }), 0, 0, -19))
  mur(12.6, 0.4, 2.1, 0, 5.8, -18.2, 1)
  for (let x = -5.4; x <= 5.5; x += 1.8) mur(0.8, 0.7, 0.5, x, 6.3, -17.35, 1)
  mur(10, 7, 2, 0, 3.5, -36, 1); mur(2, 5, 17, -4.8, 2.5, -27.5, 1); mur(2, 5, 17, 4.8, 2.5, -27.5)
  // Portes, auvent, caisses, tonneaux
  const bleu = mat(0x2d7f93), bois = mat(0xb07a42), sombre = mat(0x7d5328), encre = mat(0x1b2340)
  for (const [x, z] of [[-9.86, -5], [9.86, -9]]) scene.add(boite(0.12, 2.6, 1.7, bleu, x, 1.3, z, 0.04), boite(0.2, 0.25, 2.1, sombre, x, 2.75, z, 0.04))
  for (const [x, y, z] of [[-9.86, 4.4, -2.5], [-9.86, 4.4, -9.5], [9.86, 4.4, -4.5], [9.86, 4.4, -12]]) scene.add(boite(0.1, 1.1, 0.9, encre, x, y, z, 0.03))
  const auvent = maille(new THREE.PlaneGeometry(4.4, 2.4, 1, 1), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1, map: toile(512, 64, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f6f8f4' : '#1b2340'; c.fillRect(i * 64, 0, 64, 64) } }) }), 8.8, 3.35, -9)
  auvent.rotation.set(-Math.PI / 2, 0.32, Math.PI / 2, 'YXZ')
  scene.add(auvent)
  const caisse = (s: number, x: number, y: number, z: number, a = 0) => {
    const c = new THREE.Group()
    c.add(boite(s, s, s, bois, 0, 0, 0, 0.03))
    for (const k of [-1, 1]) { c.add(boite(s * 1.03, s * 0.13, s * 1.03, sombre, 0, k * s * 0.44, 0, 0.02)); for (const j of [-1, 1]) c.add(boite(s * 0.13, s, s * 0.13, sombre, k * s * 0.455, 0, j * s * 0.455, 0.02)) }
    c.position.set(x, y + s / 2, z)
    c.rotation.y = a
    scene.add(c)
  }
  caisse(1.7, -5.6, 0, -10.2, 0.08); caisse(1.05, -3.5, 0, -7.9, -0.2); caisse(1.1, -7.3, 0, -9.6, 0.3); caisse(1, -7.2, 1.1, -9.7, -0.1)
  caisse(1.65, 5.2, 0, -9.2, -0.1); caisse(1, 3.1, 0, -7.1, 0.25); caisse(1.2, 7.1, 0, -8.6, 0.2)
  for (const [x, z] of [[-9, -12.2], [9.2, -5.4], [8.4, -4.7]]) scene.add(cylindre(0.42, 0.42, 1.15, bleu, x, 0.58, z, 24), cylindre(0.44, 0.44, 0.07, sombre, x, 0.85, z, 24), cylindre(0.44, 0.44, 0.07, sombre, x, 0.32, z, 24))
  // Palmier derrière les toits
  for (const [x, z, h] of [[-7.5, -24, 10], [9, -26, 11.5]]) {
    scene.add(cylindre(0.22, 0.36, h, sombre, x, h / 2, z, 10))
    for (let i = 0; i < 9; i++) {
      const feuille = maille(new THREE.SphereGeometry(1, 10, 6), mat(0x4e8b4a, { flatShading: true }), 0, 0, 0)
      feuille.scale.set(1.7, 0.09, 0.36)
      const b = new THREE.Group()
      feuille.position.set(1.5, -0.35, 0); feuille.rotation.z = -0.45
      b.add(feuille); b.position.set(x, h, z); b.rotation.y = (i / 9) * Math.PI * 2
      scene.add(b)
    }
  }

  /* ---------- Cibles ---------- */
  const rond = toile(256, 256, (c) => { ['#1b2340', '#f6f8f4', '#1b2340', '#f6f8f4', '#d8432f'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(128, 128, 128 - i * 25, 0, 7); c.fill() }) })
  const faces = mat(0xffffff, { map: rond, roughness: 0.8 })
  const disque = new THREE.CylinderGeometry(0.52, 0.52, 0.09, 36)
  type Genre = 'cible' | 'kouign' | 'galette'
  type Cible = { o: THREE.Group; genre: Genre; poste: number; t: number; vie: number; touchee: boolean; base: THREE.Vector3; de: THREE.Vector3 }
  const modeles: Record<Genre, () => THREE.Object3D> = {
    cible() { const m = new THREE.Mesh(disque, [sombre, faces, faces]); m.rotation.set(Math.PI / 2, Math.PI / 2, 0); m.castShadow = true; return m },
    kouign() { const k = creerKouign(); k.scale.setScalar(0.4); k.rotation.x = 1.15; return k },
    galette() { const k = creerGaletteSaucisse(); k.scale.setScalar(0.42); k.rotation.set(0.5, 0, 0); k.position.y = -0.1; return k },
  }
  const reserve: Record<Genre, THREE.Group[]> = { cible: [], kouign: [], galette: [] }
  const prendre = (genre: Genre) => {
    const o = reserve[genre].pop()
    if (o) return o
    const n = new THREE.Group()
    n.add(modeles[genre](), boite(0.07, 1.1, 0.05, sombre, 0, -0.95, -0.05, 0.01))
    const zone = new THREE.Mesh(new THREE.SphereGeometry(genre === 'cible' ? 0.56 : 0.62, 12, 8))
    zone.visible = false
    zone.name = 'zone'
    n.add(zone)
    return n
  }
  let cibles: Cible[] = []
  const hasard = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)]
  function lever() {
    const libres = POSTES.map((_, i) => i).filter((i) => !cibles.some((c) => c.poste === i))
    if (!libres.length) return
    const poste = hasard(libres), q = POSTES[poste], tir = Math.random()
    const genre: Genre = tir < 0.13 ? 'galette' : tir < 0.24 ? 'kouign' : 'cible'
    const o = prendre(genre)
    o.scale.setScalar(q.t ?? 1)
    o.rotation.set(0, 0, 0)
    const base = new THREE.Vector3(...q.p)
    const de = base.clone().add(q.s === 'h' ? new THREE.Vector3(0, -1.9, 0) : new THREE.Vector3(q.s === 'g' ? -2.8 : 2.8, 0, 0))
    o.position.copy(de)
    scene.add(o)
    cibles.push({ o, genre, poste, t: 0, vie: (genre === 'kouign' ? 1.25 : 1.9) - Math.min(0.5, (DUREE - temps) / 90), touchee: false, base, de })
  }
  const ranger = (c: Cible) => { scene.remove(c.o); reserve[c.genre].push(c.o) }

  /* ---------- Lance-beurre, éclats et éclaboussures ---------- */
  const arme = new THREE.Group()
  const jaune = mat(0xffd23f, { roughness: 0.4 })
  arme.add(boite(0.13, 0.15, 0.5, encre, 0, 0, 0, 0.04), cylindre(0.035, 0.045, 0.3, jaune, 0, 0.02, -0.36), boite(0.1, 0.3, 0.13, encre, 0, -0.17, 0.14, 0.04), boite(0.15, 0.13, 0.24, jaune, 0, 0.12, 0.05, 0.02))
  ;(arme.children[1] as THREE.Mesh).rotation.x = Math.PI / 2
  arme.position.set(0.36, -0.3, -0.75)
  arme.scale.setScalar(0.62)
  arme.traverse((o) => { o.castShadow = false })
  camera.add(arme)
  const N = 90
  const eclats = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.09, 0.05), mat(0xffffff), N)
  eclats.frustumCulled = false
  const vol = Array.from({ length: N }, () => ({ p: new THREE.Vector3(0, -9, 0), v: new THREE.Vector3(), t: 9 }))
  for (let i = 0; i < N; i++) eclats.setColorAt(i, new THREE.Color(0xffffff))
  let iE = 0
  scene.add(eclats)
  const taches = Array.from({ length: 24 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.1, 14), new THREE.MeshStandardMaterial({ color: 0xffd23f, roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -2 })); m.visible = false; scene.add(m); return m })
  let iT = 0
  const trait = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true }))
  trait.visible = false
  scene.add(trait)

  /* ---------- Son, synthétisé ---------- */
  let audio: AudioContext | null = null, son = false
  const bip = (de: number, a: number, duree: number, type: OscillatorType, vol = 0.08) => {
    if (!son) return
    audio ??= new AudioContext()
    const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime
    o.type = type
    o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(a, t + duree)
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0001, t + duree)
    o.connect(v).connect(audio.destination); o.start(); o.stop(t + duree)
  }

  /* ---------- Partie ---------- */
  let joue = false, temps = DUREE, score = 0, tirs = 0, touches = 0, serie = 0, meilleure = 0, charge = CHARGEUR, recharge = 0, prochaine = 0, recul = 0
  const visee = new THREE.Vector2(), regard = new THREE.Vector2(), rayon = new THREE.Raycaster(), w = new THREE.Vector3(), x = new THREE.Vector3()
  const montrer = () => rappels.tableau({ score, temps: Math.ceil(temps), charge, recharge: recharge > 0, serie })
  const recharger = () => { if (joue && !recharge && charge < CHARGEUR) { recharge = 0.9; bip(180, 320, 0.2, 'square', 0.03); montrer() } }
  function placer(e: { clientX: number; clientY: number }) {
    const r = canvas.getBoundingClientRect()
    visee.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2)
  }
  function tirer(e: PointerEvent) {
    placer(e)
    if (!joue || recharge) return
    if (!charge) return recharger()
    charge--; tirs++; recul = 1
    bip(520, 120, 0.12, 'triangle')
    rayon.setFromCamera(visee, camera)
    const zones = cibles.filter((c) => !c.touchee).map((c) => c.o.getObjectByName('zone')!)
    const decor = scene.children.filter((o) => o !== camera && o !== trait && o !== eclats && !taches.some((t) => t === o) && !cibles.some((c) => c.o === o))
    const mur = rayon.intersectObjects(decor, true)[0], vu = rayon.intersectObjects(zones)[0]
    const but = vu && (!mur || vu.distance < mur.distance + 0.15) ? vu : null
    const point = (but ?? mur)?.point ?? rayon.ray.at(40, x)
    // Trait de beurre, de l'arme au point d'impact
    arme.localToWorld(w.set(0, 0.02, -0.5))
    trait.position.copy(w).add(point).multiplyScalar(0.5)
    trait.scale.y = w.distanceTo(point)
    trait.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), point.clone().sub(w).normalize())
    trait.visible = true
    if (but) {
      const c = cibles.find((q) => q.o === but.object.parent)!
      c.touchee = true; c.t = 0
      if (c.genre === 'galette') {
        score = Math.max(0, score - 3); serie = 0
        rappels.message('Pas la galette-saucisse ! -3', e.clientX, e.clientY, true)
        bip(200, 70, 0.35, 'sawtooth', 0.05)
      } else {
        touches++; serie++; meilleure = Math.max(meilleure, serie)
        const gain = (c.genre === 'kouign' ? 3 : 1) + (serie >= 5 ? 1 : 0)
        score += gain
        rappels.message(`+${gain}`, e.clientX, e.clientY)
        bip(660, 990, 0.12, 'sine')
      }
      const teintes = c.genre === 'cible' ? [0x1b2340, 0xf6f8f4, 0xd8432f] : [0xf0a83a, 0x9a4a12, 0xffd98a]
      for (let i = 0; i < 16; i++) {
        const q = vol[iE]
        q.p.copy(but.point); q.t = 0
        q.v.set((Math.random() - 0.5) * 5, Math.random() * 4.5, (Math.random() - 0.3) * 4)
        eclats.setColorAt(iE, new THREE.Color(hasard(teintes)))
        iE = (iE + 1) % N
      }
      eclats.instanceColor!.needsUpdate = true
    } else {
      serie = 0
      if (mur?.face) {
        const t = taches[iT++ % taches.length], n = mur.face.normal.clone().transformDirection(mur.object.matrixWorld)
        t.position.copy(mur.point).addScaledVector(n, 0.012)
        t.lookAt(w.copy(t.position).add(n))
        t.scale.set(0.8 + Math.random() * 0.7, 0.8 + Math.random() * 0.7, 1)
        t.visible = true
      }
    }
    if (!charge) recharger()
    montrer()
  }

  function taille() {
    const L = canvas.clientWidth, H = canvas.clientHeight
    rendu.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    rendu.setSize(L, H, false)
    camera.aspect = L / H
    camera.fov = L / H < 1 ? 78 : 58
    camera.updateProjectionMatrix()
  }
  taille()

  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), un = new THREE.Vector3(1, 1, 1)
  let avant = 0, id = 0
  function image(t: number) {
    id = requestAnimationFrame(image)
    const dt = Math.min(0.05, (t - avant) / 1000 || 0.016)
    avant = t
    regard.lerp(visee, calme ? 1 : 1 - Math.exp(-dt * 9))
    camera.rotation.set(regard.y * 0.13, -regard.x * 0.3, 0, 'YXZ')
    recul = Math.max(0, recul - dt * 7)
    arme.rotation.set(regard.y * 0.25 + recul * 0.22 - (recharge > 0 ? Math.sin((recharge / 0.9) * Math.PI) * 0.9 : 0), -regard.x * 0.3 + 0.04, 0)
    arme.position.z = -0.75 + recul * 0.1
    trait.visible = trait.visible && recul > 0.55

    if (joue) {
      const s = Math.ceil(temps)
      temps -= dt
      if (recharge > 0) { recharge = Math.max(0, recharge - dt); if (!recharge) { charge = CHARGEUR; montrer() } }
      prochaine -= dt
      if (prochaine <= 0) { lever(); prochaine = 0.42 + (temps / DUREE) * 0.45 }
      if (Math.ceil(temps) !== s) montrer()
      if (temps <= 0) {
        joue = false; temps = 0; montrer()
        rappels.fin({ score, precision: tirs ? Math.round((touches / tirs) * 100) : 0, meilleure })
      }
    }
    cibles = cibles.filter((c) => {
      c.t += dt
      if (c.touchee) {
        c.o.rotation.x = -Math.min(1.6, c.t * 9); c.o.position.y -= dt * 3.5
        if (c.t > 0.4) { ranger(c); return false }
        return true
      }
      const k = Math.min(1, c.t / 0.22, Math.max(0, (c.vie + 0.22 - c.t) / 0.22))
      c.o.position.lerpVectors(c.de, c.base, k * (2 - k))
      if (c.t > c.vie + 0.22 || (!joue && c.t > 0.3)) { ranger(c); return false }
      return true
    })
    for (let i = 0; i < N; i++) {
      const p = vol[i]
      if (p.t < 1.2) { p.t += dt; p.v.y -= 12 * dt; p.p.addScaledVector(p.v, dt); if (p.p.y < 0.04) { p.p.y = 0.04; p.v.multiplyScalar(0.3) } }
      eclats.setMatrixAt(i, m4.compose(p.p, q4.setFromEuler(e4.set(p.t * 9 + i, p.t * 7, i)), p.t < 1.2 ? un : w.set(0, 0, 0)))
    }
    eclats.instanceMatrix.needsUpdate = true
    rendu.render(scene, camera)
  }
  id = requestAnimationFrame(image)

  const fini = new AbortController(), signal = fini.signal
  canvas.addEventListener('pointermove', placer, { signal })
  canvas.addEventListener('pointerdown', tirer, { signal })
  addEventListener('resize', taille, { signal })
  addEventListener('keydown', (e) => { if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey) recharger() }, { signal })

  return {
    lancer() {
      cibles.forEach(ranger); cibles = []
      taches.forEach((t) => { t.visible = false })
      temps = DUREE; score = tirs = touches = serie = meilleure = recharge = 0; charge = CHARGEUR; prochaine = 0.6; joue = true
      montrer()
    },
    regler(actif: boolean) { son = actif; if (actif) bip(660, 990, 0.12, 'sine') },
    liberer() {
      fini.abort(); cancelAnimationFrame(id); void audio?.close()
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose() })
      rendu.dispose(); rendu.forceContextLoss()
    },
  }
}
