import "server-only";
import { appeler, type ClientRpc, type Resultat } from "@/lib/server/appeler";
import { envoyerConfirmation } from "@/lib/server/emails";
import type { DonneesDepot } from "@/lib/schemas/depot";

// Enregistrement d'un dépôt par `deposer_demande` et email de confirmation
// (stories 1.3 et 1.7). Code partagé par l'action `deposer` du formulaire
// public (lib/actions/demandes.ts), par la saisie interne (email seulement)
// et par l'intégration N8N (lib/integrations/demandes-n8n.ts) : une seule
// façon d'enregistrer une demande venue de l'extérieur.

export type ReponseDepot = { reference: string; jeton: string };

/** Données de l'email renvoyées par `deposer_demande` (migrations 0009, 0010). */
export type DonneesEmailDepot = {
  id: string;
  objet: string;
  cree_le: string;
  nom_affiche: string;
  email_contact: string;
  nouvelle: boolean;
  etat_email: string;
};

export function lireDonneesEmail(valeur: unknown): DonneesEmailDepot | null {
  if (typeof valeur !== "object" || valeur === null) return null;
  const v = valeur as Record<string, unknown>;
  if (
    typeof v.id === "string" &&
    typeof v.objet === "string" &&
    typeof v.cree_le === "string" &&
    typeof v.nom_affiche === "string" &&
    typeof v.email_contact === "string" &&
    typeof v.nouvelle === "boolean" &&
    typeof v.etat_email === "string"
  ) {
    return {
      id: v.id,
      objet: v.objet,
      cree_le: v.cree_le,
      nom_affiche: v.nom_affiche,
      email_contact: v.email_contact,
      nouvelle: v.nouvelle,
      etat_email: v.etat_email,
    };
  }
  return null;
}

/** Note le résultat de l'email ; un refus (déjà noté…) est seulement tracé. */
export async function noterResultatEmail(
  client: ClientRpc,
  demandeId: string,
  etat: string,
  code: string | null,
  origine = "deposer",
): Promise<void> {
  const notation = await appeler<unknown>(client, "noter_resultat_email", {
    p_demande_id: demandeId,
    p_etat: etat,
    p_code_erreur: code,
  });
  if (!notation.ok) {
    console.error(`[${origine}] résultat de l'email non noté : code=${notation.code}`);
  }
}

/**
 * Envoie l'email de confirmation puis note le résultat sur la demande
 * (AD-13). Ne lève jamais d'exception et ne change jamais l'issue du dépôt :
 * un échec est seulement noté (et inscrit au journal par la base).
 * Traces : codes seulement, jamais l'adresse (AD-14).
 */
export async function envoyerEmailConfirmation(
  client: ClientRpc,
  destinataire: string,
  reference: string,
  donnees: DonneesEmailDepot,
  origine = "deposer",
): Promise<void> {
  try {
    const { etat, code } = await envoyerConfirmation(destinataire, {
      demandeId: donnees.id,
      reference,
      objet: donnees.objet,
      creeLe: donnees.cree_le,
      nomAffiche: donnees.nom_affiche,
      emailContact: donnees.email_contact,
    });
    if (etat === "echec") {
      console.error(`[${origine}] email de confirmation non envoyé : code=${code ?? "inconnu"}`);
      // Envoi simultané avec la même clé d'idempotence (double clic) : l'autre
      // appel envoie l'email et note le résultat.
      if (code === "concurrent_idempotent_requests") return;
    }
    await noterResultatEmail(client, donnees.id, etat, code, origine);
  } catch {
    console.error(`[${origine}] exception pendant l'envoi de l'email de confirmation`);
  }
}

export function estReponseDepot(valeur: unknown): valeur is ReponseDepot {
  if (typeof valeur !== "object" || valeur === null) return false;
  const v = valeur as Record<string, unknown>;
  return (
    typeof v.reference === "string" &&
    /^NOVA-\d{4}-\d{4,}$/.test(v.reference) &&
    typeof v.jeton === "string" &&
    /^[0-9a-f]{64}$/.test(v.jeton)
  );
}

/**
 * Appelle `deposer_demande` avec des données déjà validées et l'empreinte
 * passée à la limite d'envois (5 en 10 minutes par empreinte, vérifiée par
 * la base).
 */
export function enregistrerDepot(
  client: ClientRpc,
  d: DonneesDepot,
  empreinte: string,
): Promise<Resultat<unknown>> {
  return appeler<unknown>(client, "deposer_demande", {
    p_cle_envoi: d.cle_envoi,
    p_nom: d.nom,
    p_email: d.email,
    p_telephone: d.telephone,
    p_societe: d.societe,
    p_categorie_id: d.categorie_id,
    p_objet: d.objet,
    p_description: d.description,
    p_consentement: d.consentement,
    p_empreinte_ip: empreinte,
  });
}

/**
 * Email de confirmation après un dépôt réussi : pour une demande nouvelle, ou
 * encore `en_attente` (premier envoi coupé, notation perdue, second envoi de
 * la même clé). La clé d'idempotence de Resend évite un second email pour la
 * même demande. Ne lève jamais d'exception.
 * `emailSaisi` : l'adresse telle que reçue ; `emailNormalise` : la même,
 * validée (sans espaces, en minuscules).
 */
export async function confirmerDepotParEmail(
  client: ClientRpc,
  donnees: ReponseDepot,
  emailSaisi: string,
  emailNormalise: string,
  origine = "deposer",
): Promise<void> {
  const donneesEmail = lireDonneesEmail(donnees);
  if (donneesEmail === null) {
    console.error(`[${origine}] données de l'email absentes de la réponse de deposer_demande`);
    const id = (donnees as Record<string, unknown>).id;
    if (typeof id === "string") {
      await noterResultatEmail(client, id, "echec", "donnees_absentes", origine);
    }
  } else if (donneesEmail.nouvelle || donneesEmail.etat_email === "en_attente") {
    // Adresse telle que saisie (sans espaces), si elle correspond à la version normalisée.
    const saisie = emailSaisi.trim();
    const destinataire = saisie.toLowerCase() === emailNormalise ? saisie : emailNormalise;
    await envoyerEmailConfirmation(client, destinataire, donnees.reference, donneesEmail, origine);
  }
}
