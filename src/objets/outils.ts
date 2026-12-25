import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const C = {
  encre: 0x1b2340, nuit: 0x0f1730, ecume: 0xf6f8f4, beurre: 0xffd23f, sel: 0xfff0b8,
  granit: 0xe0a393, granitClair: 0xf0bfae, ardoise: 0x46536b, noir: 0x23283a, noirClair: 0x363d54,
  bois: 0xd99a5b, boisFonce: 0xb87a42, vert: 0x2f7d6b, rouge: 0xd8432f,
}

export function mat(color: number, o: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o })
}

export function maille(g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(g, m)
  o.position.set(x, y, z)
  o.castShadow = o.receiveShadow = true
  return o
}

export function boite(w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0, r = 0.05) {
  return maille(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z)
}

export function cylindre(r1: number, r2: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 40) {
  return maille(new THREE.CylinderGeometry(r1, r2, h, seg), m, x, y, z)
}

/** Hasard reproductible : le décor est identique à chaque visite. */
export function alea(graine: number) {
  let a = graine
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function toile(w: number, h: number, dessin: (c: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  dessin(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}
