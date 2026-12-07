import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import type { CodeErreur } from "@/lib/erreurs";
import { lireInfosPubliques, type Categorie } from "@/lib/infos-publiques";
import { LONGUEURS_MAX, schemaDepot, type DonneesDepot } from "@/lib/schemas/depot";
import type { Resultat } from "@/lib/server/appeler";
import {
  confirmerDepotParEmail,
  enregistrerDepot,
  estReponseDepot,
  lireDonneesEmail,
} from "@/lib/server/depot";
import { empreinteIntegration, type Environnement } from "@/lib/server/empreintes";
import { creerClientService } from "@/lib/server/supabase-service";

// Lien N8N → application, version 1 (docs/conception/specifications-integration.md,
// chapitre 10) : N8N envoie une demande à `POST /api/integrations/demandes`,
// l'application l'enregistre par la MÊME fonction SQL que le formulaire
// public (`deposer_demande`). Seul endroit où INTEGRATION_N8N_SECRET est lue.
//
// Limites connues de la version 1 (aucune migration) :
// - Limite d'envois : `deposer_demande` compte 5 envois en 10 minutes par
//   empreinte. Ici l'empreinte est FIXE (HMAC de `integration:n8n`), ce n'est
//   pas une adresse IP : la limite vaut donc pour toute l'intégration, tous
//   clients confondus (le contrat prévoit 30 appels par minute).
// - `origine` et `execution` ne sont pas enregistrés en base (pas de colonne) :
//   ils sont seulement écrits dans la trace du serveur. La demande porte le
//   canal « formulaire », comme une demande du formulaire public.
// - Pas de table de correspondance des catégories : la catégorie reçue est
//   cherchée par son nom parmi les catégories actives, sinon « À trier ».

/** En dessous de cette longueur, le secret est refusé : la route reste fermée. */
export const LONGUEUR_MIN_SECRET = 32;

/** Taille maximale du corps lu, en octets (une description de 5 000 caractères tient largement). */
export const TAILLE_MAX_CORPS = 64 * 1024;

/**
 * Valeur de `Retry-After` après TROP_D_ENVOIS, en secondes : la fenêtre
 * entière de la limite (10 minutes), car la base ne dit pas quand elle se libère.
 */
export const ATTENTE_APRES_LIMITE_S = 600;

/** Nom de l'intégration dans l'empreinte fixe (`integration:n8n`). */
export const NOM_INTEGRATION = "n8n";

/** Catégories que N8N peut envoyer (contrat du chapitre 10). */
export const CATEGORIES_RECUES = ["Commercial", "Support", "Administratif", "À trier"] as const;

/** Catégorie de repli, à créer par un administrateur dans l'application. */
export const NOM_A_TRIER = "À trier";

export const ORIGINES = ["workflow", "agent"] as const;

export const LONGUEUR_MAX_EXECUTION = 50;

// Numéro d'exécution N8N : lettres, chiffres et quelques signes seulement,
// pour qu'il puisse être tracé sans risque (ni donnée personnelle, ni saut
// de ligne dans la trace).
const FORMAT_EXECUTION = /^[A-Za-z0-9_.:-]+$/;

// --- Secret partagé -----------------------------------------------------------

/** Secret attendu, ou null s'il est absent ou trop court (route fermée). */
export function lireSecretIntegration(env: Environnement = process.env): string | null {
  const secret = env.INTEGRATION_N8N_SECRET?.trim() ?? "";
  return secret.length >= LONGUEUR_MIN_SECRET ? secret : null;
}

function empreinteSha256(valeur: string): Buffer {
  return createHash("sha256").update(valeur, "utf8").digest();
}

/**
 * Vrai si l'en-tête `Authorization: Bearer <secret>` porte le bon secret.
 * Comparaison à temps constant, sur deux empreintes SHA-256 (même longueur).
 * Secret du serveur absent ou trop court : toujours faux.
 */
export function accesAutorise(entete: string | null, env: Environnement = process.env): boolean {
  const attendu = lireSecretIntegration(env);
  const recu = /^Bearer (.+)$/i.exec(entete ?? "")?.[1] ?? "";
  // Toujours comparé, même sans secret, pour ne rien révéler par la durée.
  const egal = timingSafeEqual(empreinteSha256(recu), empreinteSha256(attendu ?? ""));
  return attendu !== null && recu !== "" && egal;
}

// --- Corps de la requête --------------------------------------------------------

/** Lit le corps en texte, sans jamais dépasser `max` octets ; null au-delà ou si illisible. */
export async function lireCorpsLimite(
  requete: Request,
  max: number = TAILLE_MAX_CORPS,
): Promise<string | null> {
  const annonce = Number(requete.headers.get("content-length") ?? "0");
  if (Number.isFinite(annonce) && annonce > max) return null;
  if (requete.body === null) return "";

  const lecteur = requete.body.getReader();
  const morceaux: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await lecteur.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await lecteur.cancel();
      return null;
    }
    morceaux.push(value);
  }
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(morceaux));
  } catch {
    return null;
  }
}

/** Nom comparable : sans accents, sans majuscules, espaces réduits. */
export function normaliserNom(nom: string): string {
  return nom
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

const CATEGORIES_RECUES_NORMALISEES = CATEGORIES_RECUES.map(normaliserNom);

// Mêmes règles et mêmes longueurs que le formulaire public (schemaDepot),
// sauf la catégorie, reçue par son nom et non par son identifiant.
export const schemaDemandeN8n = schemaDepot.omit({ categorie_id: true }).extend({
  origine: z.enum(ORIGINES),
  categorie: z
    .string()
    .refine((valeur) => CATEGORIES_RECUES_NORMALISEES.includes(normaliserNom(valeur))),
  execution: z
    .union([z.string(), z.number().int().nonnegative()])
    .transform((valeur) => String(valeur).trim())
    .refine(
      (valeur) =>
        valeur.length >= 1 &&
        valeur.length <= LONGUEUR_MAX_EXECUTION &&
        FORMAT_EXECUTION.test(valeur),
    )
    .optional(),
});

export type DemandeN8n = z.output<typeof schemaDemandeN8n>;

/** Les 150 premiers caractères de la description (comptés comme en base). */
export function objetDepuisDescription(description: string): string {
  return Array.from(description.trim()).slice(0, LONGUEURS_MAX.objet).join("").trim();
}

function estVide(valeur: unknown): boolean {
  return (
    valeur === undefined || valeur === null || (typeof valeur === "string" && valeur.trim() === "")
  );
}

export type VerificationDemandeN8n =
  | { ok: true; donnees: DemandeN8n; emailRecu: string }
  | { ok: false; champs: string[] };

/**
 * Valide le corps JSON reçu. Champs facultatifs absents : comme un champ
 * laissé vide dans le formulaire. Objet absent : déduit de la description.
 * En cas d'erreur : les NOMS des champs refusés, jamais leur contenu.
 */
export function verifierDemandeN8n(corps: unknown): VerificationDemandeN8n {
  if (typeof corps !== "object" || corps === null || Array.isArray(corps)) {
    return { ok: false, champs: [] };
  }
  const brut = corps as Record<string, unknown>;
  const objetDeduit = estVide(brut.objet);
  const saisie = {
    ...brut,
    telephone: brut.telephone ?? "",
    societe: brut.societe ?? "",
    objet:
      objetDeduit && typeof brut.description === "string"
        ? objetDepuisDescription(brut.description)
        : brut.objet,
    execution: estVide(brut.execution) ? undefined : brut.execution,
  };

  const resultat = schemaDemandeN8n.safeParse(saisie);
  if (resultat.success) {
    return {
      ok: true,
      donnees: resultat.data,
      emailRecu: typeof brut.email === "string" ? brut.email : resultat.data.email,
    };
  }

  const champs: string[] = [];
  for (const probleme of resultat.error.issues) {
    const champ = probleme.path[0];
    if (typeof champ === "string" && !champs.includes(champ)) champs.push(champ);
  }
  // Objet déduit d'une description refusée : seule la description est en cause.
  if (objetDeduit && champs.includes("description")) {
    return { ok: false, champs: champs.filter((champ) => champ !== "objet") };
  }
  return { ok: false, champs };
}

// --- Catégories -------------------------------------------------------------------

/** Dernier repli : catégorie livrée avec l'application (migration 0002). */
export const NOM_REPLI = "Autre";

/**
 * Correspondance, version 1, entre les catégories du workflow N8N et les
 * catégories livrées avec l'application (migration 0002). Écrite dans le
 * code : le contrat prévoit une table modifiable par un administrateur.
 * Si un administrateur renomme ou désactive une de ces catégories, la
 * demande va dans « À trier », puis dans « Autre ».
 */
const CORRESPONDANCE_CATEGORIES: Record<string, string> = {
  [normaliserNom("Commercial")]: "Demande d'information",
  [normaliserNom("Support")]: "Problème technique",
  [normaliserNom("Administratif")]: "Question administrative",
  [normaliserNom("À trier")]: "Autre",
};

/**
 * Catégorie active de l'application pour la catégorie reçue, dans cet ordre :
 * celle du même nom (sans tenir compte de la casse ni des accents), celle de
 * la correspondance ci-dessus, « À trier », « Autre », sinon null.
 */
export function choisirCategorie(actives: readonly Categorie[], recue: string): Categorie | null {
  const parNom = (nom: string | undefined) => {
    if (nom === undefined) return null;
    const cherche = normaliserNom(nom);
    return actives.find((categorie) => normaliserNom(categorie.nom) === cherche) ?? null;
  };
  return (
    parNom(recue) ??
    parNom(CORRESPONDANCE_CATEGORIES[normaliserNom(recue)]) ??
    parNom(NOM_A_TRIER) ??
    parNom(NOM_REPLI)
  );
}

// --- Traitement d'une requête -----------------------------------------------------

export type DepotIntegration = { reference: string; nouvelle: boolean };

/** Ce dont le traitement a besoin ; simulé dans les tests (aucune base). */
export type DependancesN8n = {
  env: Environnement;
  /** Catégories actives, lues comme pour le formulaire public. */
  lireCategories: () => Promise<Resultat<Categorie[]>>;
  /** Empreinte fixe de l'intégration, ou null si elle ne peut pas être calculée. */
  empreinte: () => string | null;
  /** Enregistre la demande par `deposer_demande` (et envoie l'email de confirmation). */
  deposer: (
    donnees: DonneesDepot,
    empreinte: string,
    emailRecu: string,
  ) => Promise<Resultat<DepotIntegration>>;
};

function reponse(statut: number, corps: Record<string, unknown>, entetes: Record<string, string> = {}) {
  return Response.json(corps, {
    status: statut,
    headers: { "Cache-Control": "no-store", ...entetes },
  });
}

function refus(
  statut: number,
  code: CodeErreur,
  plus: Record<string, unknown> = {},
  entetes: Record<string, string> = {},
) {
  return reponse(statut, { ok: false, code, ...plus }, entetes);
}

/** Réponse 405 pour toute méthode autre que POST. */
export function methodeNonPermise(): Response {
  return new Response(null, { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } });
}

/**
 * Traite un appel de N8N : secret → corps → règles du formulaire → catégorie
 * → `deposer_demande`. Les réponses ne contiennent jamais de donnée du
 * client : seulement un code, les noms des champs refusés ou la référence.
 * Les traces ne contiennent ni le corps ni le secret.
 */
export async function traiterDemandeN8n(requete: Request, deps: DependancesN8n): Promise<Response> {
  try {
    if (requete.method !== "POST") return methodeNonPermise();

    if (!accesAutorise(requete.headers.get("authorization"), deps.env)) {
      if (lireSecretIntegration(deps.env) === null) {
        console.error("[integration-n8n] INTEGRATION_N8N_SECRET absente ou trop courte : route fermée");
      }
      return refus(401, "ACCES_REFUSE", {}, { "WWW-Authenticate": "Bearer" });
    }

    const texte = await lireCorpsLimite(requete);
    if (texte === null) return refus(400, "DONNEES_INVALIDES", { champs: [] });
    let corps: unknown;
    try {
      corps = JSON.parse(texte);
    } catch {
      return refus(400, "DONNEES_INVALIDES", { champs: [] });
    }

    const verification = verifierDemandeN8n(corps);
    if (!verification.ok) {
      return refus(400, "DONNEES_INVALIDES", { champs: verification.champs });
    }
    const { origine, categorie, execution, ...saisie } = verification.donnees;
    const trace = `origine=${origine} execution=${execution ?? "aucune"}`;

    const categories = await deps.lireCategories();
    if (!categories.ok) {
      console.error(`[integration-n8n] catégories illisibles : ${trace}`);
      return refus(500, "ERREUR_INATTENDUE");
    }
    const choisie = choisirCategorie(categories.donnees, categorie);
    if (choisie === null) {
      console.error(`[integration-n8n] aucune catégorie active du même nom ni « ${NOM_A_TRIER} » : ${trace}`);
      return refus(400, "CATEGORIE_INVALIDE");
    }

    const empreinte = deps.empreinte();
    if (empreinte === null) {
      console.error(`[integration-n8n] empreinte de l'intégration impossible : ${trace}`);
      return refus(500, "ERREUR_INATTENDUE");
    }

    const depot = await deps.deposer(
      { ...saisie, categorie_id: choisie.id },
      empreinte,
      verification.emailRecu,
    );
    if (!depot.ok) {
      console.warn(`[integration-n8n] demande refusée : code=${depot.code} ${trace}`);
      switch (depot.code) {
        case "TROP_D_ENVOIS":
          return refus(429, "TROP_D_ENVOIS", {}, { "Retry-After": String(ATTENTE_APRES_LIMITE_S) });
        case "DONNEES_INVALIDES":
          return refus(400, "DONNEES_INVALIDES", { champs: [] });
        case "CONSENTEMENT_REQUIS":
          return refus(400, "DONNEES_INVALIDES", { champs: ["consentement"] });
        case "CATEGORIE_INVALIDE":
          // Catégorie désactivée entre la lecture et l'enregistrement.
          return refus(400, "CATEGORIE_INVALIDE");
        default:
          return refus(500, "ERREUR_INATTENDUE");
      }
    }

    // Seule trace de l'origine et du numéro d'exécution (pas de colonne en base).
    const { reference, nouvelle } = depot.donnees;
    console.info(`[integration-n8n] demande ${nouvelle ? "créée" : "déjà reçue"} : ${trace}`);
    return nouvelle
      ? reponse(201, { ok: true, reference })
      : reponse(200, { ok: true, reference, deja_recue: true });
  } catch (erreur) {
    const nom = erreur instanceof Error ? erreur.name : typeof erreur;
    console.error(`[integration-n8n] exception : ${nom}`);
    return refus(500, "ERREUR_INATTENDUE");
  }
}

// --- Dépendances réelles (route app/api/integrations/demandes) ----------------------

const ORIGINE_TRACES = "integration-n8n";

async function lireCategoriesActives(): Promise<Resultat<Categorie[]>> {
  // Même chemin que le formulaire public : `infos_publiques()`.
  const infos = await lireInfosPubliques();
  return infos.ok ? { ok: true, donnees: infos.donnees.categories } : infos;
}

async function deposerPourIntegration(
  donnees: DonneesDepot,
  empreinte: string,
  emailRecu: string,
): Promise<Resultat<DepotIntegration>> {
  const client = creerClientService();
  const resultat = await enregistrerDepot(client, donnees, empreinte);
  if (!resultat.ok) return resultat;
  if (!estReponseDepot(resultat.donnees)) {
    throw new Error("réponse inattendue de deposer_demande");
  }
  // Même email de confirmation que pour le formulaire public (mode
  // démonstration compris). Il ne fait jamais échouer le dépôt.
  await confirmerDepotParEmail(client, resultat.donnees, emailRecu, donnees.email, ORIGINE_TRACES);
  // `nouvelle` vaut false quand la même `cle_envoi` a déjà été reçue.
  const nouvelle = lireDonneesEmail(resultat.donnees)?.nouvelle ?? true;
  return { ok: true, donnees: { reference: resultat.donnees.reference, nouvelle } };
}

export function dependancesReelles(): DependancesN8n {
  return {
    env: process.env,
    lireCategories: lireCategoriesActives,
    empreinte: () => empreinteIntegration(NOM_INTEGRATION),
    deposer: deposerPourIntegration,
  };
}
