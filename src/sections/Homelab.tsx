import type { CSSProperties } from 'react'
import { LIGNES, SOCLE, TRAVAUX } from '../donnees'
import { Arret, Fiche, Logos, Rayures } from './communs'

export const Serveur = () => (
  <section className="vitrine" id="homelab">
    <Arret vue="serveur" n={3} id="serveur">
      <div className="panneau etroit">
        <img className="marque" src="./logos/dell.svg" width="44" height="44" alt="Dell" />
        <h2>Un Dell de bureau, promu serveur</h2>
        <p>Un OptiPlex 3080 format compact, sous Debian 13. Il fait tourner mes services jour et nuit, sans écran ni clavier. Il reste une place libre à l'intérieur : elle attend un SSD.</p>
        <Fiche lignes={[['Processeur', 'Intel Core i3-10305'], ['Mémoire', '2 x 8 Go de DDR4'], ['Disque', '500 Go, 2,5 pouces'], ['Alimentation', '200 W']]} />
      </div>
    </Arret>
  </section>
)

export const Lignes = () => (
  <section className="plein marine" id="lignes">
    <Rayures />
    <div className="large">
      <div className="chapeau">
        <h2>Trois lignes en service</h2>
        <p>Chaque service vit dans son conteneur Docker, déployé avec Dokploy. On y entre à distance par Tailscale, un réseau privé.</p>
        <Logos liste={SOCLE} fond />
      </div>
      {LIGNES.map((l) => (
        <div className="ligne" key={l.titre} style={{ '--teinte': l.teinte, '--g': l.gares.length } as CSSProperties}>
          <h3>{l.titre}</h3>
          <ol>
            {l.gares.map((g) => (
              <li className="gare" key={g.nom}>
                {g.logos.length > 0 && <span className="tuiles">{g.logos.map((f) => <img key={f} src={`./logos/${f}`} alt="" width="34" height="34" />)}</span>}
                <b>{g.nom}</b><span>{g.texte}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}
      <div className="suite">
        <h3>Les prochains travaux</h3>
        <p>Un SSD pour le système et deux disques en RAID 1. Immich pour les photos, Nextcloud et Paperless-ngx pour les documents, Pi-hole sur un Raspberry Pi 4.</p>
        <Logos liste={TRAVAUX} fond />
        <p><a href="https://github.com/loul0une/homeserver">Voir la configuration sur GitHub</a></p>
      </div>
    </div>
    <Rayures bas />
  </section>
)
