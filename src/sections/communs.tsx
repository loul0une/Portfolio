import type { CSSProperties, ReactNode } from 'react'
import type { Logo } from '../donnees'

/** Un arrêt de la caméra : le texte reste en place pendant que la scène 3D bouge. */
export function Arret({ vue, n = 1, id, as: Balise = 'div', children }: { vue: string; n?: number; id?: string; as?: 'div' | 'article'; children: ReactNode }) {
  return <Balise className="arret" id={id} data-vues={vue} style={{ '--n': n } as CSSProperties}><div className="cadre">{children}</div></Balise>
}
/** Lien vers un autre site, dans un nouvel onglet. */
export const Sortie = ({ url, children, ...p }: { url: string; children: ReactNode; className?: string; 'aria-label'?: string }) => <a href={url} target="_blank" rel="noreferrer" {...p}>{children}</a>

export function Logos({ liste, fond }: { liste: Logo[]; fond?: boolean }) {
  return <ul className={fond ? 'logos fond' : 'logos'}>{liste.map((l) => <li key={l.nom}><Sortie url={l.url}><img src={l.fichier} alt="" width="24" height="24" />{l.nom}</Sortie></li>)}</ul>
}
export function Fiche({ lignes }: { lignes: [string, string][] }) {
  return <dl className="fiche">{lignes.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
}
export const Rayures = ({ bas }: { bas?: boolean }) => <div className={bas ? 'rayures bas' : 'rayures'} aria-hidden="true" />
