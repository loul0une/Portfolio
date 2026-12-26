import carte from '../carte.json'
import { Rayures, Sortie } from './communs'

const v = carte.villes
const VILLES = [
  { id: 'vannes', nom: 'Vannes', p: v.vannes, dx: -18, dy: 46, a: 'end' },
  { id: 'lannion', nom: 'Lannion', p: v.lannion, dx: -16, dy: 57, a: 'end' },
  { id: 'angers', nom: 'Angers', p: v.angers, dx: 24, dy: 10, a: 'start' },
  { id: 'cholet', nom: 'Cholet', p: v.cholet, dx: 24, dy: 42, a: 'start' },
] as const
const [va, la, an, ch] = [v.vannes, v.lannion, v.angers, v.cholet]
const ROUTE = `M${va} C ${va[0] - 30} ${va[1] - 110}, ${la[0] - 50} ${la[1] + 130}, ${la} C ${la[0] + 130} ${la[1] + 90}, ${an[0] - 40} ${an[1] - 160}, ${an} C ${an[0] + 10} ${an[1] + 40}, ${ch[0] + 42} ${ch[1] - 44}, ${ch}`

const Galette = () => (
  <g id="voyageur">
    <path className="g-saucisse" d="M-52 6C-30 16 30 16 52 6" />
    <path className="g-grill" d="M-47 1l6 13M47 1l-6 13" />
    <path className="g-galette" d="M-34 -13C-12 -7 14 -7 36 -14C41 0 38 20 31 27C10 34 -14 33 -33 26C-39 14 -39 0 -34 -13Z" />
    <path className="g-pli" d="M-30 -9C-8 4 12 14 32 24" />
    <path className="g-ble" d="M-22 14h.1M-10 22h.1M4 -2h.1M18 2h.1M27 -4h.1M-20 0h.1M-4 10h.1M14 24h.1M24 10h.1" />
  </g>
)

export function Parcours() {
  return (
    <section className="plein" id="parcours">
      <Rayures />
      <div className="large intro">
        <img src="./elouan.webp" width="640" height="640" alt="Portrait d'Elouan Gachet, souriant, lunettes rondes et polo bleu" />
        <div>
          <h2>De Vannes à Angers, avec le casse-croûte</h2>
          <p>Je viens de Vannes. J'ai appris le métier à Lannion, entre l'IUT et l'atelier d'un industriel de la photonique. Je continue aujourd'hui en école d'ingénieurs à Angers, toujours en alternance.</p>
        </div>
      </div>
      <div className="large voyage">
        <ol className="etapes">
          <li className="etape" data-lieu="vannes">
            <h3>Vannes, dans les buts</h3>
            <p className="role">Gardien de handball pendant plus de dix ans</p>
            <p>C'est ma ville d'origine, et celle où j'ai joué. Garder un but, c'est encaisser, se replacer et repartir au tir suivant, avec une équipe devant soi. J'y ai énormément appris, bien au-delà du terrain.</p>
            <div className="photos">
              <img src="./hand/gardien.webp" width="1200" height="798" loading="lazy" alt="Elouan en tenue verte de gardien, bras tendus vers le ballon" />
              <img src="./hand/equipe.webp" width="1400" height="931" loading="lazy" alt="Joueurs, joueuses et supporters réunis devant et sur le but après un match" />
            </div>
            <p className="credit">Photos : Kilian David, Nat Picture</p>
          </li>
          <li className="etape" data-lieu="lannion">
            <Sortie url="https://iut-lannion.univ-rennes.fr/" className="maison-lien"><img className="maison" src="./logos/universite-rennes.webp" width="480" height="215" alt="Université de Rennes" /></Sortie>
            <h3>IUT de Lannion</h3>
            <p className="role">BUT Informatique</p>
            <p>Trois ans pour passer du sudoku en C aux applications web complètes : algorithmique, bases de données, réseau, gestion de projet.</p>
          </li>
          <li className="etape" data-lieu="lannion">
            <Sortie url="https://www.exail.com/" className="maison-lien"><img className="maison" src="./logos/exail.webp" width="480" height="234" alt="Exail Technologies" /></Sortie>
            <h3>Exail Photonics, Lannion</h3>
            <p className="role">Alternant développeur, en troisième année de BUT</p>
            <p>J'y ai développé des applications web Symfony pour la production industrielle.</p>
          </li>
          <li className="etape" data-lieu="angers">
            <Sortie url="https://eseo.fr/" className="maison-lien"><img className="maison" src="./logos/logo-eseo.svg" width="300" height="110" alt="ESEO, grande école d'ingénieurs" /></Sortie>
            <h3>ESEO, Angers</h3>
            <p className="role">Première année du cycle ingénieur</p>
            <p>Un tronc commun qui mélange informatique et électronique. Je choisirai ma spécialité plus tard. En attendant, je conçois un amplificateur audio et je code un <Sortie url="https://github.com/Loloseiz/ProjetTrinomeE3a">jeu de la marelle</Sortie> en Python, tous deux en projet d'école.</p>
          </li>
          <li className="etape" data-lieu="cholet">
            <Sortie url="https://www.kelio.com/" className="maison-lien"><img className="maison" src="./logos/logo-kelio.svg" width="145" height="45" alt="Kelio" /></Sortie>
            <h3>Kelio, Cholet</h3>
            <p className="role">Alternant développeur, équipe BO</p>
            <p>Kelio édite des logiciels RH au sein du groupe Bodet. J'y suis en alternance pendant tout le cycle ingénieur.</p>
          </li>
        </ol>
        <div className="carte">
          <svg viewBox="60 60 900 760" role="img" aria-label="Carte de l'ouest de la France, avec le trajet de Vannes à Lannion, Angers puis Cholet">
            <path id="cote" d={carte.cote} />
            <path id="route" d={ROUTE} />
            {VILLES.map((c) => (
              <g className="ville" data-ville={c.id} key={c.id}>
                <circle cx={c.p[0]} cy={c.p[1]} r="11" />
                <text x={c.p[0] + c.dx} y={c.p[1] + c.dy} textAnchor={c.a}>{c.nom}</text>
              </g>
            ))}
            <Galette />
          </svg>
        </div>
      </div>
      <Rayures bas />
    </section>
  )
}
