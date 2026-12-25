// Génère src/carte.json : la côte (Natural Earth, domaine public) et les villes du parcours.
import { readFileSync, writeFileSync } from 'node:fs'
import { feature } from 'topojson-client'
import { geoMercator, geoPath } from 'd3-geo'

const topo = JSON.parse(readFileSync('node_modules/world-atlas/countries-10m.json'))
const pays = feature(topo, topo.objects.countries).features
const france = pays.find((f) => f.properties.name === 'France')
const L = 1000
const H = 900
const cadre = { type: 'MultiPoint', coordinates: [[-5.2, 46.55], [0.35, 49.15]] }
const proj = geoMercator().fitExtent([[20, 20], [L - 20, H - 20]], cadre).clipExtent([[-60, -900], [L + 1600, H + 900]])
const villes = { vannes: [-2.7603, 47.6559], lannion: [-3.4557, 48.7326], angers: [-0.5632, 47.4784], cholet: [-0.8784, 47.0594], rennes: [-1.6778, 48.1173], nantes: [-1.5536, 47.2184], brest: [-4.4861, 48.3904] }
const d = geoPath(proj).digits(1)(france)
writeFileSync('src/carte.json', JSON.stringify({ L, H, cote: d, villes: Object.fromEntries(Object.entries(villes).map(([k, v]) => [k, proj(v).map(Math.round)])) }))
console.log(d.length)
