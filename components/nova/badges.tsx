import {
  LIBELLE_EN_RETARD,
  libelleAge,
  libelleAgeComplet,
  type AgeDemande as Age,
} from "@/lib/delai-de-traitement";
import { LIBELLES_PRIORITE, LIBELLES_STATUT, type Priorite, type Statut } from "@/lib/domaine";
import { cn } from "@/lib/utils";

// Badges de statut et de priorité (UX-DR2, DESIGN.md) : toujours avec le mot,
// jamais la couleur seule. Statut en pilule (Nouvelle bleu, En cours orange,
// Traitée vert) ; priorité en rectangle léger (Haute rouge, Normale et Basse gris).
// « En retard » (délai de prise en charge dépassé) reprend le rectangle rouge
// de la priorité Haute : pas de nouveau style, et toujours le mot.

const COULEURS_STATUT: Record<Statut, string> = {
  nouvelle: "bg-status-nouvelle-bg text-status-nouvelle-fg",
  en_cours: "bg-status-encours-bg text-status-encours-fg",
  traitee: "bg-status-traitee-bg text-status-traitee-fg",
};

const COULEURS_PRIORITE: Record<Priorite, string> = {
  haute: "bg-priority-haute-bg text-priority-haute-fg",
  normale: "bg-priority-normale-bg text-priority-normale-fg",
  basse: "border border-border bg-priority-basse-bg text-priority-basse-fg",
};

export function BadgeStatut({ statut }: { statut: Statut }) {
  return (
    <span
      data-statut={statut}
      className={cn(
        "inline-block rounded-full px-2.5 py-0.5 text-[13px] leading-5 font-medium whitespace-nowrap",
        COULEURS_STATUT[statut],
      )}
    >
      {LIBELLES_STATUT[statut]}
    </span>
  );
}

// Forme commune aux badges en rectangle léger (priorité, « En retard »).
const CLASSE_RECTANGLE =
  "inline-block rounded-sm px-2 py-0.5 text-[13px] leading-5 font-medium whitespace-nowrap";

export function BadgePriorite({ priorite }: { priorite: Priorite }) {
  return (
    <span data-priorite={priorite} className={cn(CLASSE_RECTANGLE, COULEURS_PRIORITE[priorite])}>
      {LIBELLES_PRIORITE[priorite]}
    </span>
  );
}

/**
 * Demande Nouvelle sans responsable depuis plus de 2 jours ouvrés
 * (lib/delai-de-traitement.ts). Le mot est toujours écrit : l'information ne
 * passe jamais par la seule couleur.
 */
export function BadgeRetard() {
  return (
    <span data-retard="oui" className={cn(CLASSE_RECTANGLE, COULEURS_PRIORITE.haute)}>
      {LIBELLE_EN_RETARD}
    </span>
  );
}

/**
 * Âge d'une demande non traitée : « 3 j ouvrés » à l'écran, « En attente
 * depuis 3 jours ouvrés » pour les lecteurs d'écran, puis « En retard » si le
 * délai est dépassé. Les deux éléments passent à la ligne si la place manque.
 */
export function AgeDemande({ age, className }: { age: Age; className?: string }) {
  return (
    <span
      data-age={age.jours}
      className={cn("flex flex-wrap items-center gap-x-2 gap-y-1", className)}
    >
      <span className="text-[13px] whitespace-nowrap text-muted-foreground">
        <span aria-hidden="true">{libelleAge(age.jours)}</span>
        <span className="sr-only">{libelleAgeComplet(age.jours)}</span>
      </span>
      {age.enRetard ? <BadgeRetard /> : null}
    </span>
  );
}
