import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { creerCasque, creerClavier, creerPortable, creerServeur, creerSouris } from './objets/materiel'
import { creerBeurre, creerBolee, creerDrapeau, creerGaletteSaucisse, creerKouign, creerMer, creerPhare, rocher } from './objets/bretagne'
import { C, boite, mat } from './objets/outils'

export type Etat = {
  pos: number[]; cible: number[]
  /** Décalage du sujet dans l'image, en fraction de la largeur et de la hauteur. */
  dx: number; dy: number
  /** 0 matin, 1 nuit. */
  ciel: number
  /** 0 serveur fermé, 1 démonté. */
  demonte: number
  /** Position dans la liste des captures. */
  image: number
}

const CIELS = [
  { t: 0, haut: 0x9fd6e6, bas: 0xfff0c4, eau: 0x86cdc6, ecume: 0xffffff, soleil: 0xfff0d2, force: 2.5, ambiance: 1.25, env: 0.35 },
  { t: 0.4, haut: 0x86cbe8, bas: 0xe2f5f1, eau: 0x5fbabd, ecume: 0xffffff, soleil: 0xffffff, force: 2.5, ambiance: 1.35, env: 0.4 },
  { t: 0.75, haut: 0xf08f86, bas: 0xffd08a, eau: 0xd98a8a, ecume: 0xffe6c0, soleil: 0xffb070, force: 2.6, ambiance: 1.0, env: 0.3 },
  { t: 1, haut: 0x0b1530, bas: 0x2a4273, eau: 0x14264d, ecume: 0x6f8cc4, soleil: 0x9fb6ff, force: 0.7, ambiance: 0.55, env: 0.12 },
].map((c) => ({ ...c, haut: new THREE.Color(c.haut), bas: new THREE.Color(c.bas), eau: new THREE.Color(c.eau), ecume: new THREE.Color(c.ecume), soleil: new THREE.Color(c.soleil) }))

const adoucir = (x: number) => x * x * (3 - 2 * x)

export function creerScene(canvas: HTMLCanvasElement, captures: string[]) {
  const rendu = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  rendu.shadowMap.enabled = true
  rendu.shadowMap.type = THREE.PCFShadowMap
  rendu.shadowMap.autoUpdate = false
  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(rendu)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.05).texture
  const brume = new THREE.Fog(0xffffff, 45, 170)
  scene.fog = brume
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 500)

  /* Ciel */
  const uCiel = { haut: { value: new THREE.Color() }, bas: { value: new THREE.Color() }, nuit: { value: 0 } }
  const ciel = new THREE.Mesh(
    new THREE.SphereGeometry(300, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: uCiel,
      vertexShader: 'varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform vec3 haut,bas; uniform float nuit; varying vec3 v;
        float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
        void main(){ vec3 d=normalize(v); vec3 c=mix(bas,haut,smoothstep(-.02,.5,d.y));
          vec2 g=vec2(atan(d.x,d.z)*70.,d.y*90.); vec2 i=floor(g); float e=h(i); vec2 o=fract(g)-.5-(vec2(h(i+3.),h(i+7.))-.5)*.6;
          c+=step(.955,e)*(1.-smoothstep(.03,.1,length(o)))*nuit*smoothstep(.02,.3,d.y);
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`,
    }),
  )
  scene.add(ciel)

  const hemi = new THREE.HemisphereLight(0xffffff, 0xd9a08c, 1)
  const soleil = new THREE.DirectionalLight(0xffffff, 2)
  soleil.position.set(-11, 17, 13)
  soleil.target.position.set(0, -1, 0)
  soleil.castShadow = true
  soleil.shadow.mapSize.set(2048, 2048)
  soleil.shadow.radius = 4
  soleil.shadow.bias = -0.0006
  soleil.shadow.normalBias = 0.03
  Object.assign(soleil.shadow.camera, { left: -14, right: 14, top: 12, bottom: -13, near: 1, far: 50 })
  scene.add(hemi, soleil, soleil.target)

  /* Mer, granit, phare */
  const mer = creerMer()
  mer.m.position.y = -8
  scene.add(mer.m)
  const rochers: [number, number, [number, number, number], [number, number, number]][] = [
    [10, 1, [1.2, 0.42, 0.8], [0, -9.2, -0.5]],
    [3.4, 2, [1.2, 0.8, 1], [-11.5, -8, 1.5]], [2.2, 3, [1, 0.9, 1], [-9.2, -6, -4.5]], [2.8, 4, [1.1, 0.8, 1], [10.5, -8, -4]],
    [1.6, 5, [1.2, 0.8, 1], [9.3, -7.4, 3.2]], [1.5, 6, [1, 1.1, 1], [-8.2, -4.2, -4.8]], [1.7, 13, [1.3, 0.7, 1], [-6.5, -7.6, 6.5]],
    [5.4, 7, [1.2, 0.7, 1], [12, -9.2, -20]], [3, 8, [1, 0.9, 1], [17, -7.8, -18]], [2.4, 9, [1.1, 0.8, 1], [7.4, -7.8, -17.5]], [1.7, 10, [1, 1, 1], [16.6, -4.9, -18.8]],
    [4, 11, [1.6, 0.45, 1], [-24, -8.6, -34]], [2.4, 12, [1, 0.8, 1], [-19, -8.2, -31]],
  ]
  for (const [r, s, e, p] of rochers) { const o = rocher(r, s, e); o.position.set(...p); scene.add(o) }
  const phare = creerPhare()
  phare.g.position.set(11.6, -5.8, -20)
  scene.add(phare.g)
  const drapeau = creerDrapeau()
  drapeau.g.position.set(-7.6, -5, -5.4)
  drapeau.g.scale.setScalar(1.15)
  scene.add(drapeau.g)

  /* Bureau */
  const bureau = new THREE.Group()
  scene.add(bureau)
  const bois = mat(C.bois, { roughness: 0.65 }), pied = mat(C.boisFonce)
  bureau.add(boite(15.4, 0.32, 7.4, bois, -0.4, -0.16, 0.2, 0.12))
  for (const x of [-7.4, 6.6]) for (const z of [-2.9, 3.3]) bureau.add(boite(0.42, 6.4, 0.42, pied, x, -3.4, z, 0.08))
  bureau.add(boite(14, 0.5, 0.2, pied, -0.4, -0.55, -2.9, 0.05), boite(14, 0.5, 0.2, pied, -0.4, -0.55, 3.3, 0.05))

  const portable = creerPortable()
  portable.g.position.set(0, 0, -0.7)
  const clavier = creerClavier()
  clavier.g.position.set(0, 0, 2.3)
  const petiteSouris = creerSouris()
  petiteSouris.g.position.set(3.1, 0, 2.3)
  const casque = creerCasque()
  casque.g.position.set(-4.2, 0, -1.2)
  casque.g.rotation.y = 0.35
  const serveur = creerServeur()
  serveur.g.position.set(4.9, 0, -0.4)
  const galette = creerGaletteSaucisse()
  galette.position.set(-3.6, 0, 2.25)
  galette.rotation.y = 0.42
  const kouign = creerKouign()
  kouign.position.set(-6.1, 0, 1.6)
  const bolee = creerBolee()
  bolee.position.set(-4.5, 0, 0.75)
  bolee.rotation.y = -0.6
  const beurre = creerBeurre()
  beurre.position.set(-6.4, 0, -0.6)
  beurre.rotation.y = 0.3
  bureau.add(portable.g, clavier.g, petiteSouris.g, casque.g, serveur.g, galette, kouign, bolee, beurre)

  /* Volumes cliquables, invisibles et jamais dessinés */
  const cliquables: THREE.Mesh[] = []
  const volume = (id: string, b: THREE.Box3) => {
    const t = b.getSize(new THREE.Vector3())
    const m = new THREE.Mesh(new THREE.BoxGeometry(t.x, t.y, t.z))
    b.getCenter(m.position)
    m.name = id
    m.updateMatrixWorld()
    cliquables.push(m)
    return m
  }
  scene.updateMatrixWorld(true)
  for (const [id, o] of Object.entries({ portable: portable.g, clavier: clavier.g, souris: petiteSouris.g, casque: casque.g })) volume(id, new THREE.Box3().setFromObject(o))
  volume('serveur', new THREE.Box3(new THREE.Vector3(4.38, 0, -1.95), new THREE.Vector3(5.42, 3.1, 1.2)))
  const demontees = volume('serveur', new THREE.Box3(new THREE.Vector3(5.42, 0, -2.4), new THREE.Vector3(7.6, 3.4, 1)))
  const tour = volume('phare', new THREE.Box3(new THREE.Vector3(9.7, -5.8, -21.9), new THREE.Vector3(13.5, 3.9, -18.1)))

  /* Captures affichées sur le portable */
  const chargeur = new THREE.TextureLoader()
  const textures = captures.map((u) => {
    const t = chargeur.load(u, (tx) => rendu.initTexture(tx))
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = Math.min(8, rendu.capabilities.getMaxAnisotropy())
    return t
  })

  let L = 1, H = 1, ombre = true, demontePrecedent = -1
  function taille() {
    L = window.innerWidth
    H = canvas.clientHeight || window.innerHeight
    rendu.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    rendu.setSize(L, H, false)
    camera.aspect = L / H
  }
  taille()

  const rayon = new THREE.Raycaster(), plan = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.4), pt = new THREE.Vector3(), v = new THREE.Vector3()
  const droite = new THREE.Vector3(), haut = new THREE.Vector3(), cible = new THREE.Vector3()
  const actuel = new THREE.Vector2()
  let angle = 0.4

  return {
    taille,
    clavier,
    /** L'objet cliquable sous la souris, ou null. */
    designer(x: number, y: number) {
      rayon.setFromCamera(new THREE.Vector2(x, y), camera)
      const liste = bureau.visible ? cliquables.filter((m) => m !== demontees || demontePrecedent > 0.6) : [tour]
      return rayon.intersectObjects(liste)[0]?.object.name ?? null
    },
    liberer() { pmrem.dispose(); rendu.dispose() },
    dessiner(e: Etat, souris: { x: number; y: number; active: boolean }, temps: number, dt: number, calme: boolean) {
      /* Ciel et lumière */
      let i = 0
      while (i < CIELS.length - 2 && e.ciel > CIELS[i + 1].t) i++
      const a = CIELS[i], b = CIELS[i + 1], k = THREE.MathUtils.clamp((e.ciel - a.t) / (b.t - a.t), 0, 1)
      const n = (x: number, y: number) => x + (y - x) * k
      uCiel.haut.value.lerpColors(a.haut, b.haut, k)
      uCiel.bas.value.lerpColors(a.bas, b.bas, k)
      const nuit = THREE.MathUtils.smoothstep(e.ciel, 0.8, 1)
      uCiel.nuit.value = nuit
      brume.color.copy(uCiel.bas.value)
      mer.uniforms.eau.value.lerpColors(a.eau, b.eau, k)
      mer.uniforms.ecume.value.lerpColors(a.ecume, b.ecume, k)
      mer.uniforms.brume.value.copy(uCiel.bas.value)
      soleil.color.lerpColors(a.soleil, b.soleil, k)
      soleil.intensity = n(a.force, b.force)
      hemi.intensity = n(a.ambiance, b.ambiance)
      scene.environmentIntensity = n(a.env, b.env)
      if (!calme) { mer.uniforms.temps.value = temps; drapeau.maj(temps) }

      /* Caméra : la souris la fait légèrement pivoter autour du sujet */
      actuel.lerp(v.set(souris.x, souris.y, 0) as unknown as THREE.Vector2, calme ? 0 : 1 - Math.exp(-dt * 4))
      cible.fromArray(e.cible)
      camera.position.fromArray(e.pos)
      const dist = camera.position.distanceTo(cible)
      camera.lookAt(cible)
      droite.setFromMatrixColumn(camera.matrix, 0)
      haut.setFromMatrixColumn(camera.matrix, 1)
      camera.position.addScaledVector(droite, actuel.x * dist * 0.055).addScaledVector(haut, actuel.y * dist * 0.03)
      camera.lookAt(cible)
      camera.setViewOffset(L, H, -e.dx * L, e.dy * H, L, H)
      camera.updateMatrixWorld()

      /* Écran du portable */
      const im = THREE.MathUtils.clamp(e.image, 0, textures.length - 1), f = Math.floor(im)
      portable.uniforms.a.value = textures[f]
      portable.uniforms.b.value = textures[Math.min(f + 1, textures.length - 1)]
      portable.uniforms.k.value = im - f

      /* Clavier sous la souris */
      rayon.setFromCamera(new THREE.Vector2(souris.x, souris.y), camera)
      const touche = souris.active && rayon.ray.intersectPlane(plan, pt)
      clavier.maj(touche ? { x: pt.x - clavier.g.position.x, z: pt.z - clavier.g.position.z } : null, dt)

      /* La souris du bureau suit la vraie */
      petiteSouris.s.position.x = actuel.x * 0.35
      petiteSouris.s.position.z = -actuel.y * 0.25
      petiteSouris.s.rotation.y = -actuel.x * 0.12

      /* Kouign-amann qui tourne avec la souris */
      kouign.rotation.y = actuel.x * 1.2

      /* Serveur */
      serveur.pieces.forEach((p, j) => {
        const r = p.id === 'capot' ? THREE.MathUtils.clamp(e.demonte / 0.45, 0, 1) : THREE.MathUtils.clamp((e.demonte - 0.3 - j * 0.03) / 0.5, 0, 1)
        const q = adoucir(r)
        p.o.position.lerpVectors(p.de, p.vers, q)
        if (p.id === 'capot') p.o.visible = q < 0.995
      })
      if (!calme) serveur.helice.rotation.x = temps * 5
      ;(serveur.ssd.material as THREE.LineBasicMaterial).opacity = calme ? 1 : 0.65 + Math.sin(temps * 3) * 0.35
      if (Math.abs(e.demonte - demontePrecedent) > 0.0005) { demontePrecedent = e.demonte; ombre = true }

      /* Phare : le faisceau suit la souris, sinon il tourne */
      phare.lumiere.uniforms.force.value = nuit * 0.6
      phare.verre.emissiveIntensity = 0.3 + nuit * 3
      if (nuit > 0) {
        const vise = souris.active ? 0.15 + souris.x * 1.5 : 0.3 + Math.sin(temps * 0.35) * 1.1
        angle += (vise - angle) * (calme ? 0 : 1 - Math.exp(-dt * 3))
        phare.faisceau.rotation.set(0.05, angle, 0, 'YXZ')
      }

      // Au dernier plan il ne reste que le phare.
      const seul = e.ciel > 0.9
      if (bureau.visible === seul) { bureau.visible = drapeau.g.visible = !seul; ombre = true }

      if (ombre) { rendu.shadowMap.needsUpdate = true; ombre = false }
      rendu.render(scene, camera)
    },
    /** Position à l'écran d'une pièce du serveur, pour y accrocher son étiquette. */
    surEcran(id: string) {
      const p = serveur.pieces.find((q) => q.id === id)!
      p.o.getWorldPosition(v).project(camera)
      return { x: ((v.x + 1) / 2) * L, y: ((1 - v.y) / 2) * H }
    },
  }
}
