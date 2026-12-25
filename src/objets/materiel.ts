import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { C, boite, cylindre, maille, mat } from './outils'

/* ---------- MSI Katana 15 ---------- */
export function creerPortable() {
  const g = new THREE.Group()
  const coque = mat(C.noir, { roughness: 0.5 })
  const W = 4.4, D = 3
  g.add(boite(W, 0.22, D, coque, 0, 0.14, 0, 0.09))
  const touches = new THREE.InstancedMesh(new RoundedBoxGeometry(0.21, 0.05, 0.21, 2, 0.02), mat(0x3b4260, { emissive: C.rouge, emissiveIntensity: 0.12 }), 15 * 5)
  const m = new THREE.Matrix4()
  for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) touches.setMatrixAt(r * 15 + c, m.makeTranslation((c - 7) * 0.255, 0.27, -1.05 + r * 0.255))
  g.add(touches)
  g.add(boite(1.35, 0.012, 0.8, mat(C.noirClair, { roughness: 0.4 }), -0.15, 0.255, 0.85, 0.005))

  const capot = new THREE.Group()
  capot.position.set(0, 0.22, -D / 2 + 0.06)
  capot.rotation.x = -0.2
  capot.add(boite(W, 2.86, 0.1, coque, 0, 1.45, 0, 0.05))
  const uniforms = { a: { value: null as THREE.Texture | null }, b: { value: null as THREE.Texture | null }, k: { value: 0 } }
  const ecran = new THREE.Mesh(
    new THREE.PlaneGeometry(4.16, 2.6),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      // Volet qui descend, bordé d'un trait beurre.
      fragmentShader: `uniform sampler2D a,b; uniform float k; varying vec2 v;
        void main(){ float y=1.-v.y; float f=k*1.04; vec3 c = y<f-.02 ? texture2D(b,v).rgb : y<f ? vec3(1.,.644,.05) : texture2D(a,v).rgb;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        }`,
    }),
  )
  ecran.position.set(0, 1.49, 0.056)
  capot.add(ecran)
  g.add(capot)
  return { g, uniforms }
}

/* ---------- MCHOSE A60, 60 % ---------- */
const RANGEES: [string, number][][] = [
  ['Escape', ...'1234567890'.split('').map((n) => 'Digit' + n), 'Minus', 'Equal', 'Backspace:2'],
  ['Tab:1.5', ...'QWERTYUIOP'.split('').map((l) => 'Key' + l), 'BracketLeft', 'BracketRight', 'Backslash:1.5'],
  ['CapsLock:1.75', ...'ASDFGHJKL'.split('').map((l) => 'Key' + l), 'Semicolon', 'Quote', 'Enter:2.25'],
  ['ShiftLeft:2.25', ...'ZXCVBNM'.split('').map((l) => 'Key' + l), 'Comma', 'Period', 'Slash', 'ShiftRight:2.75'],
  ['ControlLeft:1.25', 'MetaLeft:1.25', 'AltLeft:1.25', 'Space:6.25', 'AltRight:1.25', 'MetaRight:1.25', 'ContextMenu:1.25', 'ControlRight:1.25'],
].map((r) => r.map((t) => { const [c, w] = t.split(':'); return [c, Number(w ?? 1)] as [string, number] }))

export function creerClavier() {
  const g = new THREE.Group()
  const U = 0.23
  const L = 15 * U
  g.add(boite(L + 0.2, 0.26, 5 * U + 0.2, mat(C.noir, { roughness: 0.45 }), 0, 0.15, 0, 0.09))
  const cap = new RoundedBoxGeometry(1, 0.15, 1, 3, 0.035)
  const p = cap.attributes.position
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setXYZ(i, p.getX(i) * 0.86, p.getY(i), p.getZ(i) * 0.84)
  cap.computeVertexNormals()
  const n = RANGEES.flat().length
  const inst = new THREE.InstancedMesh(cap, mat(0xffffff, { roughness: 0.6 }), n)
  inst.castShadow = inst.receiveShadow = true
  const pos: { x: number; z: number; w: number }[] = []
  const codes = new Map<string, number>()
  const base = new THREE.Color(C.ecume), accent = new THREE.Color(C.beurre), marine = new THREE.Color(C.ardoise)
  const couleurs: THREE.Color[] = []
  RANGEES.forEach((r, j) => {
    let x = -L / 2
    r.forEach(([code, w]) => {
      codes.set(code, pos.length)
      couleurs.push(code === 'Escape' || code === 'Enter' ? accent : w > 1 && code !== 'Space' ? marine : base)
      pos.push({ x: x + (w * U) / 2, z: (j - 2) * U, w })
      x += w * U
    })
  })
  const enfonce = new Float32Array(n)
  const cible = new Float32Array(n)
  const appui = new Set<number>()
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color()
  const rose = new THREE.Color(0xff8f7a)
  const ecrire = () => {
    for (let i = 0; i < n; i++) {
      const k = pos[i]
      m.compose(v.set(k.x, 0.355 - enfonce[i] * 0.085, k.z), q, s.set(k.w * U - 0.02, 1, U - 0.02))
      inst.setMatrixAt(i, m)
      inst.setColorAt(i, c.copy(couleurs[i]).lerp(rose, enfonce[i]))
    }
    inst.instanceMatrix.needsUpdate = true
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true
  }
  ecrire()
  g.add(inst)
  return {
    g,
    touche(code: string, bas: boolean) {
      const i = codes.get(code)
      if (i !== undefined) bas ? appui.add(i) : appui.delete(i)
    },
    /** x, z : position de la souris dans le repère du clavier, ou null. */
    maj(p: { x: number; z: number } | null, dt: number) {
      let bouge = false
      for (let i = 0; i < n; i++) {
        let f = appui.has(i) ? 1 : 0
        if (p) {
          const dx = Math.max(0, Math.abs(p.x - pos[i].x) - (pos[i].w - 1) * U * 0.5), dz = p.z - pos[i].z
          f = Math.max(f, 1 - Math.hypot(dx, dz) / 0.34)
        }
        cible[i] = Math.max(0, f)
        const d = cible[i] - enfonce[i]
        if (Math.abs(d) > 0.002) { enfonce[i] += d * Math.min(1, dt * (d > 0 ? 26 : 9)); bouge = true }
      }
      if (bouge) ecrire()
    },
  }
}

/* ---------- Razer Basilisk V3 X HyperSpeed ---------- */
export function creerSouris() {
  const g = new THREE.Group()
  g.add(boite(2.5, 0.05, 2.1, mat(C.encre, { roughness: 1 }), 0, 0.03, 0, 0.02))
  const noir = mat(C.noir, { roughness: 0.5 }), clair = mat(C.noirClair, { roughness: 0.45 })
  const s = new THREE.Group()
  // Coque : une sphère étirée, bombée vers l'arrière et pincée sur les côtés.
  const geo = new THREE.SphereGeometry(1, 60, 40)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const e = (v: number, n: number) => Math.sign(v) * Math.pow(Math.abs(v), n)
    x = e(x, 0.72); z = e(z, 0.8)
    const pince = 1 - 0.13 * Math.exp(-Math.pow((z + 0.05) * 2.4, 2))
    const bosse = 0.8 + 0.42 * Math.exp(-Math.pow((z - 0.3) * 1.35, 2))
    p.setXYZ(i, x * 0.4 * pince, Math.max(0, y) * 0.4 * bosse - x * 0.05, z * 0.7)
  }
  geo.computeVertexNormals()
  s.add(maille(geo, noir, 0, 0.09, 0))
  // Repose-pouce, boutons de côté, fente des clics et molette
  const pouce = maille(new THREE.SphereGeometry(1, 30, 16), noir, -0.4, 0.12, 0.12)
  pouce.scale.set(0.2, 0.07, 0.42)
  s.add(pouce)
  for (const z of [-0.02, 0.24]) s.add(boite(0.05, 0.07, 0.22, clair, -0.345, 0.32, z, 0.025))
  s.add(boite(0.018, 0.05, 0.5, mat(0x0d1120), 0, 0.385, -0.36, 0.008))
  const molette = cylindre(0.11, 0.11, 0.09, clair, 0, 0.37, -0.36)
  molette.rotation.z = Math.PI / 2
  const anneau = maille(new THREE.TorusGeometry(0.108, 0.014, 8, 30), mat(C.beurre, { emissive: C.beurre, emissiveIntensity: 0.7 }), 0, 0.37, -0.36)
  anneau.rotation.y = Math.PI / 2
  s.add(molette, anneau)
  s.position.y = 0.05
  s.scale.setScalar(1.12)
  g.add(s)
  return { g, s }
}

/* ---------- SteelSeries Arctis 1, sur son support ---------- */
export function creerCasque() {
  const g = new THREE.Group()
  const noir = mat(C.noir, { roughness: 0.6 }), mousse = mat(C.noirClair, { roughness: 1 }), acier = mat(0xaab3c5, { roughness: 0.35, metalness: 0.5 })
  const bois = mat(C.boisFonce)
  g.add(cylindre(0.75, 0.8, 0.14, bois, 0, 0.07, 0), boite(0.2, 2.4, 0.2, bois, 0, 1.3, 0, 0.05), boite(0.42, 0.2, 0.7, bois, 0, 2.42, 0, 0.1))
  const c = new THREE.Group()
  c.position.y = 1.62
  const arc = maille(new THREE.TorusGeometry(0.95, 0.085, 14, 60, Math.PI), noir)
  arc.scale.set(1, 1, 2.4)
  const rembourrage = maille(new THREE.TorusGeometry(0.87, 0.07, 14, 50, Math.PI * 0.62), mousse)
  rembourrage.rotation.z = Math.PI * 0.19
  rembourrage.scale.set(1, 1, 2.2)
  c.add(arc, rembourrage)
  for (const s of [-1, 1]) {
    c.add(boite(0.06, 0.5, 0.2, acier, s * 0.95, -0.12, 0, 0.02))
    const coque = cylindre(0.5, 0.56, 0.24, noir, s * 1.02, -0.5, 0)
    coque.rotation.z = (-s * Math.PI) / 2
    const oreille = maille(new THREE.TorusGeometry(0.38, 0.15, 16, 40), mousse, s * 0.82, -0.5, 0)
    oreille.rotation.y = Math.PI / 2
    const rond = cylindre(0.3, 0.3, 0.02, mat(C.noirClair, { roughness: 0.4 }), s * 1.15, -0.5, 0)
    rond.rotation.z = Math.PI / 2
    c.add(coque, oreille, rond)
  }
  const micro = new THREE.CatmullRomCurve3([[-1.05, -0.8, 0.3], [-1.05, -1.0, 0.6], [-0.85, -1.08, 0.95], [-0.5, -1.05, 1.1]].map((a) => new THREE.Vector3(...(a as [number, number, number]))))
  c.add(maille(new THREE.TubeGeometry(micro, 30, 0.035, 8), noir))
  const bout = maille(new THREE.CapsuleGeometry(0.075, 0.12, 6, 14), mousse, -0.45, -1.05, 1.11)
  bout.rotation.z = Math.PI / 2
  c.add(bout)
  g.add(c)
  return { g }
}

/* ---------- Dell OptiPlex 3080 SFF, démontable ---------- */
export type Piece = { id: string; o: THREE.Object3D; de: THREE.Vector3; vers: THREE.Vector3 }

export function creerServeur() {
  const g = new THREE.Group()
  const L = 1, H = 3, P = 3
  const coque = mat(C.noir, { roughness: 0.6 }), creux = mat(0x2d344a, { roughness: 0.8 })
  const e = 0.07
  g.add(
    boite(e, H, P, creux, -L / 2 + e / 2, H / 2 + 0.06, 0, 0.02),
    boite(L, e, P, coque, 0, 0.06 + e / 2, 0, 0.02),
    boite(L, e, P, coque, 0, H + 0.06 - e / 2, 0, 0.02),
    boite(L, H, e, coque, 0, H / 2 + 0.06, -P / 2, 0.02),
    boite(L + 0.02, H + 0.02, 0.16, coque, 0, H / 2 + 0.06, P / 2, 0.05),
  )
  // Façade : grille, bouton, ports
  const trait = mat(0x141828)
  for (let i = 0; i < 13; i++) g.add(boite(0.66, 0.035, 0.02, trait, 0, 0.45 + i * 0.105, P / 2 + 0.08, 0.008))
  const bouton = cylindre(0.1, 0.1, 0.03, mat(C.beurre, { emissive: C.beurre, emissiveIntensity: 0.5 }), 0.2, 2.72, P / 2 + 0.09)
  bouton.rotation.x = Math.PI / 2
  g.add(bouton)
  for (let i = 0; i < 4; i++) g.add(boite(0.1, 0.22, 0.02, trait, -0.2, 1.98 + i * 0.27, P / 2 + 0.08, 0.01))

  const pieces: Piece[] = []
  const piece = (id: string, o: THREE.Object3D, de: [number, number, number], vers: [number, number, number]) => {
    o.position.set(...de)
    g.add(o)
    pieces.push({ id, o, de: new THREE.Vector3(...de), vers: new THREE.Vector3(...vers) })
  }
  piece('capot', boite(e, H, P, coque, 0, 0, 0, 0.02), [L / 2 - e / 2, H / 2 + 0.06, 0], [0.9, 8.5, -0.6])

  const carte = new THREE.Group()
  carte.add(boite(0.05, 1.9, 1.9, mat(C.vert)))
  const puce = mat(0x1d2a30), or = mat(C.beurre, { roughness: 0.4 })
  ;([[-0.72, 0.6, 0.2, 0.3], [-0.7, -0.5, 0.35, 0.35], [0.1, -0.78, 0.16, 0.7], [0.75, 0.1, 0.12, 0.5], [0.45, -0.55, 0.2, 0.2]] as const).forEach(([y, z, h, d], i) => carte.add(boite(0.07, h, d, i % 2 ? puce : or, 0.05, y, z, 0.01)))
  carte.add(boite(0.12, 0.5, 0.5, puce, 0.05, 0.42, 0.25, 0.02))
  piece('carte', carte, [-0.4, 1.95, -0.4], [0.35, 1.95, -0.4])

  const ventirad = new THREE.Group()
  ventirad.add(boite(0.26, 0.86, 0.86, mat(0xaab3c5, { metalness: 0.4, roughness: 0.4 }), 0, 0, 0, 0.03))
  const helice = new THREE.Group()
  for (let i = 0; i < 7; i++) {
    const pale = boite(0.03, 0.3, 0.16, coque, 0, 0.2, 0, 0.01)
    const b = new THREE.Group()
    pale.rotation.y = 0.5
    b.add(pale)
    b.rotation.x = (i / 7) * Math.PI * 2
    helice.add(b)
  }
  const moyeu = cylindre(0.11, 0.11, 0.08, coque)
  moyeu.rotation.z = Math.PI / 2
  helice.add(moyeu)
  helice.position.x = 0.17
  const cercle = maille(new THREE.TorusGeometry(0.4, 0.025, 8, 40), coque, 0.17, 0, 0)
  cercle.rotation.y = Math.PI / 2
  ventirad.add(helice, cercle)
  piece('cpu', ventirad, [-0.1, 2.35, -0.15], [1.9, 2.75, 0.05])

  const ram = new THREE.Group()
  for (const z of [-0.09, 0.09]) {
    const b = new THREE.Group()
    b.add(boite(0.3, 1.25, 0.035, mat(C.vert), 0, 0, 0, 0.01))
    for (let i = 0; i < 4; i++) b.add(boite(0.17, 0.2, 0.06, puce, 0.02, -0.45 + i * 0.3, 0, 0.01))
    b.position.z = z
    ram.add(b)
  }
  piece('ram', ram, [-0.2, 2.1, -1.0], [2.1, 2.45, -1.35])

  const disque = new THREE.Group()
  disque.add(boite(0.14, 1, 0.72, mat(0xaab3c5, { metalness: 0.4, roughness: 0.4 }), 0, 0, 0, 0.03), boite(0.02, 0.62, 0.52, mat(C.ecume), 0.075, 0.1, 0, 0.005), boite(0.022, 0.14, 0.52, mat(C.rouge), 0.077, 0.34, 0, 0.005))
  piece('disque', disque, [0.1, 0.72, 0.85], [2.1, 1.05, 0.85])

  const alim = new THREE.Group()
  alim.add(boite(0.6, 0.72, 1.35, mat(0x8a93a8, { metalness: 0.4, roughness: 0.5 }), 0, 0, 0, 0.03))
  for (let i = 0; i < 5; i++) alim.add(boite(0.02, 0.04, 0.8, trait, 0.3, -0.2 + i * 0.1, 0, 0.005))
  piece('alim', alim, [0, 0.55, -0.6], [1.0, 0.5, -1.35])

  // Emplacement M.2 vide : la place du futur SSD, en fil de fer.
  const ssd = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.06, 0.3, 1.05)), new THREE.LineBasicMaterial({ color: C.beurre, transparent: true }))
  piece('ssd', ssd, [-0.32, 1.32, 0.0], [2.4, 1.75, -0.35])
  return { g, pieces, helice, ssd }
}
