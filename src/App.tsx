import { useEffect, useState } from 'react'
import { INGREDIENTS, OBJETS, PROJETS } from './donnees'
import { demarrer } from './moteur'
import { Arret, Logos, Rayures, Sortie } from './sections/communs'
import { Lignes, Serveur } from './sections/Homelab'
import { Jeu } from './sections/Jeu'
import { Materiel } from './sections/Materiel'
import { Parcours } from './sections/Parcours'

const PIECES = [['cpu', 'Core i3-10305'], ['ram', '2 x 8 Go'], ['disque', '500 Go'], ['alim', '200 W'], ['ssd', 'SSD à venir']]

export function App() {
  // React écrit la page ; le moteur anime le DOM et la 3D hors de React, sans re-rendu au scroll.
  useEffect(demarrer, [])
  const [enJeu, setEnJeu] = useState(false)
  useEffect(() => {
    const ouvrir = () => setEnJeu(true)
    addEventListener('ouvrir-jeu', ouvrir)
    return () => removeEventListener('ouvrir-jeu', ouvrir)
  }, [])
  return (
    <>
      <a className="evite" href="#parcours">Aller au contenu</a>
      <canvas id="scene" aria-hidden="true" />
      <div id="pieces" aria-hidden="true">
        {PIECES.map(([id, texte]) => <div className={id === 'ssd' ? 'piece libre' : 'piece'} data-piece={id} key={id}><span>{texte}</span></div>)}
      </div>
      <div id="bulle" aria-hidden="true" />
      {enJeu && <Jeu fermer={() => setEnJeu(false)} />}
      <header className="barre">
        <a href="#accueil" className="logo" aria-label="Retour en haut"><img src="./logo.svg" alt="" width="40" height="40" /></a>
        <nav aria-label="Sections"><a href="#parcours">Parcours</a><a href="#projets">Projets</a><a href="#homelab">Homelab</a><a href="#contact">Contact</a></nav>
      </header>
      <main>
        <section className="vitrine" id="accueil">
          <Arret vue="accueil" n={2}>
            <div className="titre-accueil">
              <h1>Elouan Gachet</h1>
              <p>Développeur en alternance chez Kelio, élève ingénieur à l'ESEO Angers. Vannetais d'origine, formé à Lannion, d'où le granit rose.</p>
              <p className="indice">Il suffit de faire défiler. Les objets se cliquent, le phare aussi.</p>
            </div>
          </Arret>
        </section>
        <Parcours />
        <section className="vitrine" id="projets">
          {PROJETS.map((p) => (
            <Arret as="article" vue={p.vue} n={p.arrets} key={p.vue}>
              <div className="panneau">
                <h2><img className="logo-projet" src={p.logo} alt="" width="52" height="52" />{p.nom}</h2>
                <p>{p.intro}</p>
                <ul>{p.points.map((t) => <li key={t}>{t}</li>)}</ul>
                <Logos liste={p.pile} />
                {p.depot && <p><Sortie url={p.depot}>Voir le code</Sortie></p>}
                <div className="replis"><img src={p.capture} width="1280" height="800" loading="lazy" alt={p.alt} /></div>
              </div>
            </Arret>
          ))}
        </section>
        <Serveur />
        <Lignes />
        <Materiel />
        <section className="plein jaune" id="beurre">
          <Rayures />
          <div className="large">
            <div className="fonte"><h2 id="fondant">100&nbsp;% pur beurre</h2></div>
            <div className="etiquette">
              <p>Développeur demi-sel. Origine Vannes, fabriqué à Lannion, affiné à Angers.</p>
              <table>
                <caption>Ingrédients</caption>
                <tbody>{INGREDIENTS.map(([nom, liste]) => <tr key={nom}><th scope="row">{nom}</th><td><Logos liste={liste} /></td></tr>)}</tbody>
              </table>
              <p>Peut contenir des traces de caramel. À conserver près d'un terminal.</p>
            </div>
          </div>
          <Rayures bas />
        </section>
        <section className="vitrine" id="contact">
          <Arret vue="contact">
            <div className="fin">
              <h2>Kenavo, et à bientôt</h2>
              <p>Un projet, une question, une bonne adresse de crêperie ? Écrivez-moi sur LinkedIn.</p>
              <p className="liens">
                <Sortie className="bouton" url="https://www.linkedin.com/in/elouan-gachet-8a39402aa/">Me contacter sur LinkedIn</Sortie>
                <Sortie url="https://github.com/loul0une?tab=repositories">Mes projets sur GitHub</Sortie>
                <Sortie url="https://gitlab.com/loul0une">GitLab</Sortie>
                <Sortie url="https://github.com/loul0une/Portfolio">Le code de ce site</Sortie>
              </p>
              <p className="petit">Ce phare, c'est <Sortie url={OBJETS.phare.url!}>Mean Ruz, à Ploumanac'h</Sortie>.</p>
              <p><a className="bouton clair" href="#accueil">Remonter en haut</a></p>
            </div>
          </Arret>
        </section>
      </main>
    </>
  )
}
