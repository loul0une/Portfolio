import { FICHE_PORTABLE, OBJETS, ouvrirJeu } from '../donnees'
import { Arret, Fiche, Sortie } from './communs'

const Marque = ({ f, nom }: { f: string; nom: string }) => <img className="marque" src={`./logos/${f}.svg`} width="44" height="44" alt={nom} />

export const Materiel = () => (
  <section className="vitrine" id="materiel">
    <Arret vue="portable"><div className="panneau etroit">
      <Marque f="msi" nom="MSI" />
      <h2>MSI Katana 15</h2>
      <p>Le poste de travail, et de jeu.</p>
      <Fiche lignes={[['Processeur', 'Intel Core i7-12650H, 12e génération'], ['Carte graphique', 'GeForce RTX 4070'], ['Mémoire', '16 Go']]} />
      <p className="liens"><button type="button" className="bouton" onClick={ouvrirJeu}>Lancer une partie</button><Sortie url={FICHE_PORTABLE}>Voir la fiche</Sortie></p>
    </div></Arret>
    <Arret vue="clavier"><div className="panneau etroit">
      <h2>MCHOSE Ace 60</h2>
      <p>Un clavier 60 % : ni pavé numérique, ni flèches, et plus de place pour la souris.</p>
      <p className="astuce">Passez la souris sur les touches, ou tapez sur votre propre clavier.</p>
      <p><Sortie url={OBJETS.clavier.url!}>Voir la fiche</Sortie></p>
    </div></Arret>
    <Arret vue="souris"><div className="panneau etroit">
      <Marque f="razer" nom="Razer" />
      <h2>Razer Basilisk V3 X HyperSpeed</h2>
      <p>Sans fil, avec un repose-pouce. La place gagnée sur le clavier est pour elle.</p>
      <p><Sortie url={OBJETS.souris.url!}>Voir la fiche</Sortie></p>
    </div></Arret>
    <Arret vue="casque"><div className="panneau etroit">
      <Marque f="steelseries" nom="SteelSeries" />
      <h2>SteelSeries Arctis 1</h2>
      <p>Le casque des parties entre amis et des longues sessions de code.</p>
      <p><Sortie url={OBJETS.casque.url!}>Voir la fiche</Sortie></p>
    </div></Arret>
    <Arret vue="jeux"><div className="panneau etroit" id="jeux">
      <h2>Une fois le terminal fermé</h2>
      <p>Tout ce matériel sert aussi à jouer.</p>
      <dl className="jeux">
        <div className="coeur"><dt><Sortie url="https://www.ubisoft.com/fr-fr/game/rainbow-six/siege">Rainbow Six Siege</Sortie></dt><dd>Mon jeu de cœur, avant tous les autres.</dd></div>
        <div><dt><img src="./logos/counterstrike.svg" alt="" width="24" height="24" /><Sortie url="https://www.counter-strike.net/cs2">Counter-Strike 2</Sortie></dt><dd>L'autre jeu de tir du bureau.</dd></div>
        <div><dt><Sortie url="https://www.supergiantgames.com/games/hades/">Hades</Sortie></dt><dd>On y meurt, puis on recommence.</dd></div>
      </dl>
      <p><button type="button" className="bouton" onClick={ouvrirJeu}>Jouer sur mon PC</button></p>
    </div></Arret>
    <Arret vue="gouter"><div className="panneau etroit">
      <h2>Le carburant</h2>
      <p>Une galette-saucisse, sans sauce ni discussion. Un kouign-amann pour le dessert. Une bolée de cidre, et le beurre demi-sel à portée de main.</p>
    </div></Arret>
  </section>
)
