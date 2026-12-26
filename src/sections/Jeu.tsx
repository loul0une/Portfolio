import { useEffect, useRef, useState } from 'react'
import type { Bilan, creerJeu, Tableau } from '../jeu'

const CLE = 'sable-chaud-record'
const lireRecord = () => { try { return Number(localStorage.getItem(CLE)) || 0 } catch { return 0 } }

/** Le mini-jeu s'ouvre quand on clique sur le PC portable. */
export function Jeu({ fermer }: { fermer: () => void }) {
  const boite = useRef<HTMLDialogElement>(null), toile = useRef<HTMLCanvasElement>(null), messages = useRef<HTMLDivElement>(null)
  const jeu = useRef<ReturnType<typeof creerJeu> | null>(null)
  const [etat, setEtat] = useState<'charge' | 'pret' | 'joue' | 'fin' | 'panne'>('charge')
  const [t, setT] = useState<Tableau>({ score: 0, temps: 45, charge: 12, recharge: false, serie: 0 })
  const [bilan, setBilan] = useState<(Bilan & { record: boolean }) | null>(null)
  const [record, setRecord] = useState(0)
  const [son, setSon] = useState(false)

  useEffect(() => {
    let parti = false
    boite.current?.showModal()
    document.documentElement.classList.add('en-jeu')
    setRecord(lireRecord())
    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches
    import('../jeu').then(({ creerJeu }) => {
      if (parti || !toile.current) return
      jeu.current = creerJeu(toile.current, {
        tableau: setT,
        message(texte, x, y, mauvais) {
          const m = document.createElement('span')
          m.textContent = texte
          if (mauvais) m.className = 'mauvais'
          m.style.left = `${x}px`; m.style.top = `${y}px`
          m.addEventListener('animationend', () => m.remove())
          setTimeout(() => m.remove(), 1200)
          messages.current?.append(m)
        },
        fin(b) {
          const ancien = lireRecord()
          if (b.score > ancien) { try { localStorage.setItem(CLE, String(b.score)) } catch { /* stockage refusé */ } }
          setRecord(Math.max(ancien, b.score))
          setBilan({ ...b, record: b.score > ancien })
          setEtat('fin')
        },
      }, calme)
      setEtat('pret')
    }).catch(() => { if (!parti) setEtat('panne') })
    return () => { parti = true; jeu.current?.liberer(); jeu.current = null; document.documentElement.classList.remove('en-jeu') }
  }, [])

  const jouer = () => { jeu.current?.lancer(); setEtat('joue') }
  return (
    <dialog className={`jeu ${etat}`} ref={boite} onClose={fermer} aria-labelledby="titre-jeu">
      <canvas ref={toile} />
      <div className="messages" ref={messages} aria-hidden="true" />
      <div className="tableau">
        <p><b>{t.score}</b> points{t.serie >= 5 && <em>série de {t.serie}</em>}</p>
        <p><b>{t.temps}</b> s</p>
        <p>{t.recharge ? 'Recharge…' : <><b>{t.charge}</b> / 12</>}</p>
        <button type="button" aria-pressed={son} onClick={() => { jeu.current?.regler(!son); setSon(!son) }}>{son ? 'Couper le son' : 'Mettre le son'}</button>
        <button type="button" onClick={() => boite.current?.close()}>Quitter</button>
      </div>
      {etat !== 'joue' && (
        <div className="ardoise">
          <h2 id="titre-jeu">{etat === 'fin' ? `${bilan!.score} points` : 'Sable chaud'}</h2>
          {etat === 'charge' && <p>Chargement de la ruelle…</p>}
          {etat === 'panne' && <p>Le jeu a besoin de WebGL, que ce navigateur ne propose pas. Essayez avec un autre.</p>}
          {etat === 'pret' && <>
            <p>45 secondes pour tartiner un maximum de cibles au lance-beurre. Visez, cliquez, et rechargez avec R.</p>
            <ul><li>Une cible vaut 1 point, un kouign-amann 3.</li><li>Après cinq touches d'affilée, chaque tir rapporte 1 point de plus.</li><li>Tirer sur une galette-saucisse coûte 3 points. Il y a des limites.</li></ul>
          </>}
          {etat === 'fin' && <p>{bilan!.record ? 'Nouveau record. ' : ''}Précision de {bilan!.precision} %, meilleure série&nbsp;: {bilan!.meilleure}.</p>}
          {record > 0 && etat !== 'charge' && !(etat === 'fin' && bilan!.record) && <p>Votre record : {record} points.</p>}
          {(etat === 'pret' || etat === 'fin') && <button type="button" className="bouton" autoFocus onClick={jouer}>{etat === 'fin' ? 'Rejouer' : 'Jouer'}</button>}
        </div>
      )}
    </dialog>
  )
}
