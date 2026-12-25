import type { CSSProperties, ReactNode } from 'react'
import type { Logo } from '../donnees'

/** Un arrêt de la caméra : le texte reste en place pendant que la scène 3D bouge. */
export function Arret({ vue, n = 1, id, as: Balise = 'div', children }: { vue: string; n?: number; id?: string; as?: 'div' | 'article'; children: ReactNode }) {
  return <Balise className="arret" id={id} data-vues={vue} style={{ '--n': n } as CSSProperties}><div className="cadre">{children}</div></Balise>
}
export function Logos({ liste, fond }: { liste: Logo[]; fond?: boolean }) {
  return <ul className={fond ? 'logos fond' : 'logos'}>{liste.map((l) => <li key={l.nom}><img src={l.fichier} alt="" width="24" height="24" />{l.nom}</li>)}</ul>
}
export function Fiche({ lignes }: { lignes: [string, string][] }) {
  return <dl className="fiche">{lignes.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
}
export const Rayures = ({ bas }: { bas?: boolean }) => <div className={bas ? 'rayures bas' : 'rayures'} aria-hidden="true" />
