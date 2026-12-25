import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { C, alea, boite, cylindre, maille, mat, toile } from './outils'

/* ---------- Galette-saucisse ---------- */
export function creerGaletteSaucisse() {
  const g = new THREE.Group()
  const saucisse = new THREE.Group()
  const courbe = new THREE.CatmullRomCurve3([-1.3, -0.65, 0, 0.65, 1.3].map((x) => new THREE.Vector3(x, 0.32 + x * x * 0.06, 0)))
  const grille = toile(512, 128, (c) => {
    c.fillStyle = '#c2683a'; c.fillRect(0, 0, 512, 128)
    const r = alea(3)
    for (let i = 0; i < 260; i++) { c.fillStyle = r() > 0.5 ? 'rgba(120,48,22,.22)' : 'rgba(240,170,110,.22)'; c.beginPath(); c.arc(r() * 512, r() * 128, 2 + r() * 7, 0, 7); c.fill() }
    c.strokeStyle = 'rgba(74,28,16,.75)'; c.lineWidth = 9
    for (let x = -100; x < 560; x += 46) { c.beginPath(); c.moveTo(x, 20); c.lineTo(x + 26, 100); c.stroke() }
  })
  const peau = mat(0xffffff, { map: grille, roughness: 0.38 })
  saucisse.add(maille(new THREE.TubeGeometry(courbe, 60, 0.25, 24), peau))
  for (const s of [-1, 1]) {
    const bout = maille(new THREE.SphereGeometry(0.25, 24, 18), mat(0xa9552e, { roughness: 0.4 }), s * 1.3, courbe.getPoint(1).y, 0)
    saucisse.add(bout, maille(new THREE.SphereGeometry(0.06, 10, 8), mat(0x7a3a20), s * 1.55, courbe.getPoint(1).y + 0.03, 0))
  }
  g.add(saucisse)

  // La galette de blé noir : une feuille enroulée autour de la saucisse.
  const ble = toile(512, 512, (c) => {
    c.fillStyle = '#a98560'; c.fillRect(0, 0, 512, 512)
    const r = alea(9)
    for (let i = 0; i < 90; i++) { const x = r() * 512, y = r() * 512, R = 12 + r() * 46; const d = c.createRadialGradient(x, y, 0, x, y, R); d.addColorStop(0, 'rgba(96,60,36,.5)'); d.addColorStop(1, 'rgba(96,60,36,0)'); c.fillStyle = d; c.fillRect(x - R, y - R, 2 * R, 2 * R) }
    for (let i = 0; i < 900; i++) { c.fillStyle = r() > 0.4 ? 'rgba(66,42,28,.6)' : 'rgba(222,190,146,.7)'; c.beginPath(); c.arc(r() * 512, r() * 512, 0.8 + r() * 2.6, 0, 7); c.fill() }
  })
  const nu = 40, nv = 90, pos: number[] = [], uv: number[] = [], ind: number[] = []
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu, v = j / nv
    const a = -2.0 + v * Math.PI * 2.75
    const biais = (v - 0.5) * 0.35
    const x = (u - 0.5) * 1.75 + biais * (u - 0.2) + Math.sin(a * 2 + u * 5) * 0.02
    const evase = Math.pow(Math.abs(u - 0.5) * 2, 3) * 0.05
    const R = 0.285 + v * 0.12 + evase + (v > 0.92 ? (v - 0.92) * 0.9 : 0)
    pos.push(x, 0.34 + x * x * 0.05 + Math.cos(a) * R * 0.94, Math.sin(a) * R * 1.06)
    uv.push(u, v * 1.4)
    if (i < nu && j < nv) { const k = i * (nv + 1) + j; ind.push(k, k + 1, k + nv + 1, k + 1, k + nv + 2, k + nv + 1) }
  }
  const f = new THREE.BufferGeometry()
  f.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  f.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  f.setIndex(ind)
  f.computeVertexNormals()
  ble.wrapS = ble.wrapT = THREE.RepeatWrapping
  g.add(maille(f, mat(0xffffff, { map: ble, side: THREE.DoubleSide, roughness: 0.9 })))
  // Serviette en papier
  const papier = boite(2.3, 0.03, 1.7, mat(C.ecume, { roughness: 1 }), 0, 0.02, 0, 0.01)
  papier.rotation.y = 0.35
  g.add(papier)
  return g
}

/* ---------- Kouign-amann ---------- */
export function creerKouign() {
  const g = new THREE.Group()
  g.add(cylindre(1.28, 1.05, 0.09, mat(C.ecume, { roughness: 0.4 }), 0, 0.05, 0, 60))
  const lisere = maille(new THREE.TorusGeometry(1.24, 0.02, 8, 80), mat(0x2f5fae), 0, 0.1, 0)
  lisere.rotation.x = Math.PI / 2
  g.add(lisere)
  const caramel = mat(0xffffff, { vertexColors: true, roughness: 0.24 })
  const r = alea(5)
  const teinter = (geo: THREE.BufferGeometry, y0: number, y1: number) => {
    const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color()
    const fonce = new THREE.Color(0x86380c), dore = new THREE.Color(0xf0a83a), clair = new THREE.Color(0xffd98a)
    for (let i = 0; i < p.count; i++) {
      const t = THREE.MathUtils.clamp((p.getY(i) - y0) / (y1 - y0), 0, 1)
      c.copy(fonce).lerp(dore, Math.min(1, t * 1.15) * (0.72 + 0.28 * Math.sin(p.getX(i) * 9 + p.getZ(i) * 7))).lerp(clair, Math.max(0, t - 0.75) * 2 * r())
      col.set([c.r, c.g, c.b], i * 3)
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return geo
  }
  const corps = new THREE.CylinderGeometry(0.93, 0.98, 0.34, 90, 5)
  const p = corps.attributes.position
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + Math.sin(a * 11) * 0.018 + Math.sin(p.getY(i) * 60) * 0.012
    p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k)
  }
  corps.computeVertexNormals()
  g.add(maille(teinter(corps, -0.2, 0.3), caramel, 0, 0.27, 0))
  // Feuilletage en spirale
  const pts: THREE.Vector3[] = []
  const tours = 6.4
  for (let i = 0; i <= 340; i++) {
    const t = i / 340, a = t * tours * Math.PI * 2, R = 0.05 + t * 0.86
    pts.push(new THREE.Vector3(Math.cos(a) * R, 0.09 * (1 - t * t) + Math.sin(a * 7.3) * 0.022 + Math.sin(a * 3.1) * 0.014, Math.sin(a) * R))
  }
  const spirale = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 620, 0.076, 10)
  spirale.scale(1, 1.15, 1)
  g.add(maille(teinter(spirale, -0.08, 0.16), caramel, 0, 0.45, 0))
  return g
}

/* ---------- Bolée de cidre et beurre demi-sel ---------- */
export function creerBolee() {
  const g = new THREE.Group()
  const profil = [[0.28, 0], [0.32, 0.04], [0.3, 0.1], [0.52, 0.28], [0.6, 0.55], [0.6, 0.62], [0.55, 0.62], [0.54, 0.5], [0.4, 0.22], [0, 0.18]].map(([x, y]) => new THREE.Vector2(x, y))
  g.add(maille(new THREE.LatheGeometry(profil, 50), mat(C.ecume, { roughness: 0.3, side: THREE.DoubleSide })))
  for (const [y, R] of [[0.5, 0.598], [0.44, 0.58]]) {
    const l = maille(new THREE.TorusGeometry(R, 0.014, 8, 60), mat(0x2f5fae), 0, y, 0)
    l.rotation.x = Math.PI / 2
    g.add(l)
  }
  g.add(cylindre(0.53, 0.5, 0.02, mat(0xe39a2c, { roughness: 0.12 }), 0, 0.49, 0))
  const anse = maille(new THREE.TorusGeometry(0.15, 0.04, 10, 24), mat(C.ecume, { roughness: 0.3 }), 0.68, 0.42, 0)
  g.add(anse)
  return g
}

export function creerBeurre() {
  const g = new THREE.Group()
  const emballage = toile(512, 256, (c) => {
    c.fillStyle = '#f6f8f4'; c.fillRect(0, 0, 512, 256)
    c.fillStyle = '#1b2340'
    for (let i = 0; i < 3; i++) { c.fillRect(0, 14 + i * 18, 512, 8); c.fillRect(0, 234 - i * 18, 512, 8) }
    c.font = '64px Caprasimo, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'
    c.fillText('demi-sel', 256, 130)
  })
  const beurre = mat(C.beurre, { roughness: 0.45 }), blanc = mat(C.ecume)
  g.add(boite(1.7, 0.06, 1, mat(C.boisFonce), 0, 0.04, 0, 0.03))
  g.add(boite(1.3, 0.42, 0.62, beurre, 0, 0.28, 0, 0.05))
  const papier = maille(new THREE.BoxGeometry(0.86, 0.45, 0.66), [blanc, blanc, mat(0xffffff, { map: emballage }), blanc, mat(0xffffff, { map: emballage }), blanc] as unknown as THREE.Material, 0.24, 0.29, 0)
  g.add(papier)
  return g
}

/* ---------- Granit rose, phare et mer ---------- */
export function rocher(rayon: number, graine: number, etire: [number, number, number] = [1, 0.75, 1]) {
  const r = alea(graine)
  const ico = new THREE.IcosahedronGeometry(1, 14)
  ico.deleteAttribute('normal')
  ico.deleteAttribute('uv')
  const geo = mergeVertices(ico, 1e-4)
  const p = geo.attributes.position, v = new THREE.Vector3(), col = new Float32Array(p.count * 3), c = new THREE.Color()
  const ph = [r() * 9, r() * 9, r() * 9, r() * 9]
  const bas = new THREE.Color(0xa8685e), haut = new THREE.Color(C.granitClair), lichen = new THREE.Color(0xf4d9a8)
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize()
    const n = Math.sin(v.x * 2.1 + ph[0]) * 0.12 + Math.sin(v.y * 2.7 + ph[1]) * 0.1 + Math.sin(v.z * 2.3 + ph[2]) * 0.12 + Math.sin((v.x + v.z) * 5 + ph[3]) * 0.03
    const creux = Math.exp(-Math.pow((v.y - 0.15 + Math.sin(v.x * 3 + ph[1]) * 0.12) * 9, 2)) * 0.07
    const k = 1 + n - creux
    const grain = Math.sin(v.x * 23 + ph[0]) * Math.sin(v.y * 29) * Math.sin(v.z * 26 + ph[2])
    c.copy(bas).lerp(haut, THREE.MathUtils.clamp(v.y * 0.55 + 0.6 - creux * 6, 0, 1))
    if (grain > 0.35 && v.y > 0.1) c.lerp(lichen, 0.35)
    col.set([c.r, c.g, c.b], i * 3)
    p.setXYZ(i, v.x * k * rayon * etire[0], v.y * k * rayon * etire[1], v.z * k * rayon * etire[2])
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  geo.computeVertexNormals()
  return maille(geo, mat(0xffffff, { vertexColors: true, roughness: 0.95 }))
}

export function creerPhare() {
  const g = new THREE.Group()
  const pierre = toile(256, 512, (c) => {
    const r = alea(12)
    c.fillStyle = '#b87a6c'; c.fillRect(0, 0, 256, 512)
    for (let y = 0; y < 16; y++) for (let x = -1; x < 5; x++) {
      const l = 58 + r() * 12
      c.fillStyle = `hsl(${12 + r() * 6} ${42 + r() * 12}% ${l + 8}%)`
      c.fillRect(x * 64 + (y % 2) * 32 + 1, y * 32 + 1, 62, 30)
    }
  })
  const granit = mat(0xffffff, { map: pierre, roughness: 0.95 }), uni = mat(C.granit), ombre = mat(0x5a3a3e)
  const tour = maille(new THREE.CylinderGeometry(1.35, 1.65, 7.4, 4), granit, 0, 3.7, 0)
  tour.rotation.y = Math.PI / 4
  g.add(tour, boite(3.4, 0.5, 3.4, uni, 0, 0.2, 0, 0.06), boite(2.7, 0.34, 2.7, uni, 0, 7.5, 0, 0.05))
  for (const [x, z] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) g.add(boite(0.32, 0.5, 0.32, uni, x, 7.9, z, 0.04))
  for (const y of [2.2, 4.4]) g.add(boite(0.42, 0.8, 0.1, ombre, 0, y, 1.13 - y * 0.03, 0.02), boite(0.1, 0.8, 0.42, ombre, 1.13 - y * 0.03, y, 0, 0.02))
  g.add(boite(0.75, 1.3, 0.12, mat(C.encre), 0, 0.95, 1.14, 0.03))
  const verre = mat(0xfff0b8, { emissive: 0xffc93a, emissiveIntensity: 0.3 })
  g.add(cylindre(0.62, 0.62, 1.1, verre, 0, 8.2, 0, 20), cylindre(0.72, 0.72, 0.1, mat(C.encre), 0, 7.72, 0, 20))
  const toit = maille(new THREE.ConeGeometry(0.85, 0.75, 20), mat(C.rouge), 0, 9.1, 0)
  g.add(toit, maille(new THREE.SphereGeometry(0.12, 12, 10), mat(C.rouge), 0, 9.52, 0))
  // Faisceau
  const faisceau = new THREE.Group()
  faisceau.position.y = 8.2
  const geo = new THREE.ConeGeometry(4.2, 46, 40, 1, true)
  geo.translate(0, -23, 0)
  geo.rotateX(-Math.PI / 2)
  const lumiere = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { force: { value: 0 } },
    vertexShader: 'varying float d; varying vec3 n; varying vec3 w; void main(){ d=length(position)/46.; vec4 m=modelViewMatrix*vec4(position,1.); w=normalize(-m.xyz); n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*m; }',
    fragmentShader: 'uniform float force; varying float d; varying vec3 n; varying vec3 w; void main(){ float f=pow(abs(dot(normalize(n),normalize(w))),1.5); gl_FragColor=vec4(vec3(1.,.84,.5)*f*pow(1.-d,1.6)*force,1.); }',
  })
  faisceau.add(new THREE.Mesh(geo, lumiere))
  g.add(faisceau)
  return { g, verre, faisceau, lumiere }
}

/* Gwenn ha Du : neuf bandes et les hermines. */
export function creerDrapeau() {
  const g = new THREE.Group()
  const t = toile(480, 320, (c) => {
    c.fillStyle = '#f6f8f4'; c.fillRect(0, 0, 480, 320)
    c.fillStyle = '#14182a'
    for (let i = 0; i < 9; i += 2) c.fillRect(0, (i * 320) / 9, 480, 320 / 9)
    c.fillStyle = '#f6f8f4'; c.fillRect(0, 0, 200, (4 * 320) / 9)
    c.fillStyle = '#14182a'
    const hermine = (x: number, y: number) => {
      c.beginPath(); c.moveTo(x, y - 4); c.quadraticCurveTo(x + 2, y + 8, x + 9, y + 16); c.lineTo(x + 3, y + 13); c.lineTo(x, y + 18); c.lineTo(x - 3, y + 13); c.lineTo(x - 9, y + 16); c.quadraticCurveTo(x - 2, y + 8, x, y - 4); c.fill()
      for (const [a, b] of [[0, -11], [-6, -5], [6, -5]]) { c.beginPath(); c.arc(x + a, y + b, 3, 0, 7); c.fill() }
    }
    for (let i = 0; i < 4; i++) { hermine(28 + i * 48, 24); hermine(28 + i * 48, 112) }
    for (let i = 0; i < 3; i++) hermine(52 + i * 48, 68)
  })
  const mt = maille(new THREE.CylinderGeometry(0.05, 0.07, 6.4, 10), mat(C.ecume), 0, 3.2, 0)
  const toileGeo = new THREE.PlaneGeometry(2.7, 1.8, 24, 6)
  toileGeo.translate(1.35, 0, 0)
  const voile = maille(toileGeo, mat(0xffffff, { map: t, side: THREE.DoubleSide }), 0.05, 5.4, 0)
  g.add(mt, voile)
  const base = Float32Array.from(toileGeo.attributes.position.array)
  return {
    g,
    maj(temps: number) {
      const p = toileGeo.attributes.position
      for (let i = 0; i < p.count; i++) {
        const x = base[i * 3]
        p.setZ(i, Math.sin(x * 2.4 - temps * 3.2) * 0.13 * x)
        p.setY(i, base[i * 3 + 1] - x * x * 0.03)
      }
      p.needsUpdate = true
      toileGeo.computeVertexNormals()
    },
  }
}

export function creerMer() {
  const uniforms = { temps: { value: 0 }, eau: { value: new THREE.Color() }, ecume: { value: new THREE.Color() }, brume: { value: new THREE.Color() } }
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 400),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: 'varying vec3 p; varying float d; void main(){ vec4 w=modelMatrix*vec4(position,1.); p=w.xyz; vec4 v=viewMatrix*w; d=-v.z; gl_Position=projectionMatrix*v; }',
      // Des lignes d'écume régulières, comme une marinière.
      fragmentShader: `uniform float temps; uniform vec3 eau,ecume,brume; varying vec3 p; varying float d;
        void main(){
          float o = sin(p.x*.32+temps*.35)*.35 + sin(p.x*.11-temps*.2)*.5 + sin(p.x*.9+p.z*.2+temps*.6)*.07;
          float z = p.z*.42 + o - temps*.12;
          float l = abs(fract(z)-.5);
          float larg = .055*(.5+.5*sin(p.x*.23+floor(z)*2.4+temps*.15));
          float aa = fwidth(z)*1.2;
          float t = (1.-smoothstep(larg-aa,larg+aa,l))*smoothstep(0.,.02,larg);
          t *= 1.-smoothstep(28.,75.,d);
          vec3 c = mix(eau, ecume, t*.85);
          c = mix(c, brume, smoothstep(30.,150.,d));
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`,
    }),
  )
  m.rotation.x = -Math.PI / 2
  return { m, uniforms }
}
