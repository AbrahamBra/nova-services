import type { Statut } from "@/lib/domaine";
import { FUSEAU } from "@/lib/format";

// Âge d'une demande et délai de prise en charge, en jours ouvrés.
// Fonctions pures : aucune lecture en base, `maintenant` est un paramètre.
//
// Règle écrite (indicateur SM-6 du PRD, repris dans
// docs/conception/workflows-metier.md, « Délai de prise en charge d'une
// demande ») : « Aucune demande Nouvelle ne reste sans responsable plus de
// 2 jours ouvrés ». C'est le seul délai écrit sur les demandes des clients :
// aucun délai de résolution n'est fixé.
//
// Interprétation retenue (la plus simple) :
//   - on compte depuis la date de dépôt (`cree_le`), seule date lue par la
//     liste. Une demande libérée ou rouverte garde donc son âge depuis le
//     dépôt, pas depuis son retour en Nouvelle ;
//   - on compte des jours entiers du calendrier de Paris, pas des heures :
//     une demande déposée un lundi a 2 jours ouvrés le mercredi (jusqu'à
//     minuit) et est en retard à partir du jeudi à 00:00 ;
//   - l'âge est affiché pour toute demande non traitée (Nouvelle, En cours) ;
//     « En retard » ne concerne que la demande Nouvelle sans responsable,
//     comme l'écrit la règle.
//
// LIMITE : les jours fériés ne sont PAS pris en compte. Un jour férié du
// lundi au vendredi compte comme un jour ouvré.

/** Délai de prise en charge, en jours ouvrés (SM-6). */
export const DELAI_JOURS_OUVRES = 2;

export const LIBELLE_EN_RETARD = "En retard";

const MS_PAR_JOUR = 86_400_000;

// « 2026-12-07 » : jour du calendrier à l'heure de Paris.
const formatJourParis = new Intl.DateTimeFormat("en-CA", {
  timeZone: FUSEAU,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * Numéro du jour de Paris (nombre de jours depuis le 01/01/1970). Le jour est
 * lu à l'heure de Paris, puis compté sans heure : les changements d'heure
 * d'été et d'hiver n'ont aucun effet.
 */
function numeroJourParis(date: Date): number {
  let annee = 0;
  let mois = 0;
  let jour = 0;
  for (const partie of formatJourParis.formatToParts(date)) {
    if (partie.type === "year") annee = Number(partie.value);
    else if (partie.type === "month") mois = Number(partie.value);
    else if (partie.type === "day") jour = Number(partie.value);
  }
  return Date.UTC(annee, mois - 1, jour) / MS_PAR_JOUR;
}

/** Du lundi au vendredi. Le 01/01/1970 (jour 0) est un jeudi. */
function estOuvre(numeroJour: number): boolean {
  const jourSemaine = (((numeroJour + 4) % 7) + 7) % 7; // 0 = dimanche
  return jourSemaine !== 0 && jourSemaine !== 6;
}

function versDate(valeur: Date | string): Date {
  const date = valeur instanceof Date ? valeur : new Date(valeur);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`Date invalide : ${String(valeur)}`);
  }
  return date;
}

/**
 * Nombre de jours ouvrés (du lundi au vendredi, à l'heure de Paris) entre le
 * départ et maintenant : les jours ouvrés qui suivent le jour de départ,
 * jusqu'au jour de `maintenant` inclus. Le jour de départ ne compte pas.
 * Même jour : 0. Départ dans le futur : 0, jamais négatif.
 * Les jours fériés ne sont pas pris en compte.
 */
export function joursOuvresEcoules(depart: Date | string, maintenant: Date): number {
  const debut = numeroJourParis(versDate(depart));
  const fin = numeroJourParis(versDate(maintenant));
  if (fin <= debut) return 0;

  // Chaque semaine entière compte 5 jours ouvrés ; il reste au plus 6 jours.
  const semaines = Math.floor((fin - debut) / 7);
  let jours = semaines * 5;
  for (let jour = debut + semaines * 7 + 1; jour <= fin; jour++) {
    if (estOuvre(jour)) jours++;
  }
  return jours;
}

export type AgeDemande = {
  /** Jours ouvrés depuis le dépôt. */
  jours: number;
  /** Nouvelle, sans responsable, depuis plus de 2 jours ouvrés. */
  enRetard: boolean;
};

/**
 * Âge d'une demande non traitée, ou `null` pour une demande traitée (rien à
 * afficher). Exactement 2 jours ouvrés : pas en retard ; 3 : en retard.
 */
export function ageDemande(
  demande: { statut: Statut; creeLe: string; sansResponsable: boolean },
  maintenant: Date,
): AgeDemande | null {
  if (demande.statut === "traitee") return null;
  const jours = joursOuvresEcoules(demande.creeLe, maintenant);
  const enRetard =
    demande.statut === "nouvelle" && demande.sansResponsable && jours > DELAI_JOURS_OUVRES;
  return { jours, enRetard };
}

/** Libellé court : « 0 j ouvré », « 1 j ouvré », « 3 j ouvrés ». */
export function libelleAge(jours: number): string {
  return `${jours} j ${jours > 1 ? "ouvrés" : "ouvré"}`;
}

/** Libellé complet, pour les lecteurs d'écran : « En attente depuis 3 jours ouvrés ». */
export function libelleAgeComplet(jours: number): string {
  return `En attente depuis ${jours} ${jours > 1 ? "jours ouvrés" : "jour ouvré"}`;
}
