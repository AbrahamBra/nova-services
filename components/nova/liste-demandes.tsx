import Link from "next/link";
import { AgeDemande, BadgePriorite, BadgeStatut } from "@/components/nova/badges";
import { ageDemande } from "@/lib/delai-de-traitement";
import type { LigneDemande } from "@/lib/demandes";
import { LIBELLES_CANAL } from "@/lib/domaine";
import { adresseAvecPage, type ParametresAdresse } from "@/lib/filtres";
import { formaterDateHeure } from "@/lib/format";

// Tableau des demandes (EXPERIENCE.md §4, §8, §9.4 ; UX-DR8) :
//   - ordinateur (≥ 1 024 px) : tableau complet, 9 colonnes ;
//   - tablette (640–1 023 px) : tableau réduit (référence, date, objet,
//     statut, priorité) ;
//   - téléphone (< 640 px) : une carte par demande.
// Toute la ligne (ou la carte) ouvre le détail : la référence est un vrai
// lien, étendu à toute la ligne par un pseudo-élément.
// À 1 440 px avec le menu ouvert, les 9 colonnes tiennent sans défilement
// horizontal (story 1.6) : largeurs minimales resserrées, et le nom du
// responsable peut se couper.
// Âge des demandes non traitées (lib/delai-de-traitement.ts) : « 3 j ouvrés »
// et, si le délai de prise en charge est dépassé, « En retard ». Pas de
// nouvelle colonne : sous la date dans le tableau (les deux éléments passent
// à la ligne plutôt que d'élargir la colonne), avec les badges sur téléphone.
// Calculé ici, côté serveur, avec la date de dépôt déjà lue : aucune requête.

/**
 * Adresse du détail. Les filtres et le numéro de page de la liste sont
 * transmis, pour que « ← Retour aux demandes » y ramène (story 2.5).
 */
export function adresseDetail(
  reference: string,
  parametres: ParametresAdresse = {},
  page: number = 1,
): string {
  return adresseAvecPage(`/equipe/demandes/${encodeURIComponent(reference)}`, parametres, page);
}

// Lien de la référence, étendu à toute la ligne (ou carte) parente, qui doit
// être en `position: relative`. Le contour de focus entoure toute la ligne.
const CLASSE_LIEN_REFERENCE =
  "font-mono font-medium whitespace-nowrap text-primary underline-offset-2 outline-none hover:underline after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-[inherit] focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-ring";

const CLASSE_ENTETE =
  "border-b border-border bg-background px-3 py-2.5 text-left text-[13px] font-medium whitespace-nowrap text-muted-foreground";

const CLASSE_CELLULE = "border-b border-muted px-3 py-3 align-top";

// Colonnes visibles seulement sur ordinateur.
const ORDINATEUR = "hidden lg:table-cell";

function Vide() {
  return <span className="text-muted-foreground">—</span>;
}

type Props = {
  lignes: LigneDemande[];
  /** Paramètres de l'adresse de la liste, transmis au détail. */
  parametres?: ParametresAdresse;
  /** Page affichée, transmise au détail. */
  page?: number;
  /** Nom accessible du tableau (story 2.8 : « Mes demandes en cours »). */
  libelle?: string;
  /** Instant de référence pour l'âge des demandes (par défaut : maintenant). */
  maintenant?: Date;
};

/** Âge d'une ligne non traitée, ou null (demande traitée). */
function ageLigne(ligne: LigneDemande, maintenant: Date) {
  return ageDemande(
    { statut: ligne.statut, creeLe: ligne.creeLe, sansResponsable: ligne.responsable === null },
    maintenant,
  );
}

export function ListeDemandes({
  lignes,
  parametres = {},
  page = 1,
  libelle = "Demandes",
  maintenant = new Date(),
}: Props) {
  // Un seul calcul par ligne, pour le tableau et pour les cartes.
  const avecAge = lignes.map((ligne) => ({ ligne, age: ageLigne(ligne, maintenant) }));

  return (
    <>
      {/* Tablette et ordinateur. */}
      <div className="hidden overflow-x-auto rounded-lg border border-border bg-surface sm:block">
        <table aria-label={libelle} className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th scope="col" className={CLASSE_ENTETE}>Référence</th>
              <th scope="col" className={CLASSE_ENTETE}>Date</th>
              <th scope="col" className={`${CLASSE_ENTETE} ${ORDINATEUR}`}>Demandeur</th>
              <th scope="col" className={CLASSE_ENTETE}>Objet</th>
              <th scope="col" className={`${CLASSE_ENTETE} ${ORDINATEUR}`}>Catégorie</th>
              <th scope="col" className={`${CLASSE_ENTETE} ${ORDINATEUR}`}>Canal</th>
              <th scope="col" className={CLASSE_ENTETE}>Statut</th>
              <th scope="col" className={CLASSE_ENTETE}>Priorité</th>
              <th scope="col" className={`${CLASSE_ENTETE} ${ORDINATEUR}`}>Responsable</th>
            </tr>
          </thead>
          <tbody>
            {avecAge.map(({ ligne, age }) => (
              <tr
                key={ligne.id}
                data-reference={ligne.reference}
                className="relative transition-colors last:[&>td]:border-b-0 hover:bg-background"
              >
                <td className={CLASSE_CELLULE}>
                  <Link
                    href={adresseDetail(ligne.reference, parametres, page)}
                    prefetch={false}
                    className={CLASSE_LIEN_REFERENCE}
                  >
                    {ligne.reference}
                  </Link>
                </td>
                <td className={`${CLASSE_CELLULE} whitespace-nowrap text-foreground/80`}>
                  <span data-date className="block">
                    {formaterDateHeure(ligne.creeLe)}
                  </span>
                  {age ? <AgeDemande age={age} className="mt-1" /> : null}
                </td>
                <td className={`${CLASSE_CELLULE} ${ORDINATEUR} min-w-36`}>
                  <span className="block font-medium break-words">{ligne.nom}</span>
                  {ligne.societe ? (
                    <span className="block text-[13px] break-words text-muted-foreground">
                      {ligne.societe}
                    </span>
                  ) : null}
                </td>
                <td className={`${CLASSE_CELLULE} min-w-40 break-words`}>{ligne.objet}</td>
                <td className={`${CLASSE_CELLULE} ${ORDINATEUR}`}>{ligne.categorie}</td>
                <td className={`${CLASSE_CELLULE} ${ORDINATEUR} whitespace-nowrap`}>
                  {LIBELLES_CANAL[ligne.canal]}
                </td>
                <td className={CLASSE_CELLULE}>
                  <BadgeStatut statut={ligne.statut} />
                </td>
                <td className={CLASSE_CELLULE}>
                  <BadgePriorite priorite={ligne.priorite} />
                </td>
                <td className={`${CLASSE_CELLULE} ${ORDINATEUR} min-w-24 wrap-anywhere`}>
                  {ligne.responsable ?? <Vide />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Téléphone : une carte par demande. */}
      <ul className="space-y-3 sm:hidden" aria-label={libelle}>
        {avecAge.map(({ ligne, age }) => (
          <li
            key={ligne.id}
            data-reference={ligne.reference}
            className="relative rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-background"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <Link
                href={adresseDetail(ligne.reference, parametres, page)}
                prefetch={false}
                className={CLASSE_LIEN_REFERENCE}
              >
                {ligne.reference}
              </Link>
              <span className="text-[13px] text-muted-foreground">
                {formaterDateHeure(ligne.creeLe)}
              </span>
            </div>
            <p className="mt-1.5 font-medium break-words">{ligne.objet}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <BadgeStatut statut={ligne.statut} />
              <BadgePriorite priorite={ligne.priorite} />
              {age ? <AgeDemande age={age} /> : null}
            </div>
            <p className="mt-2 text-[13px] break-words text-muted-foreground">
              {ligne.nom}
              {ligne.societe ? ` · ${ligne.societe}` : ""}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
