import { afterEach, describe, expect, it, vi } from "vitest";
import type { Categorie } from "@/lib/infos-publiques";
import type { DonneesDepot } from "@/lib/schemas/depot";
import type { Resultat } from "@/lib/server/appeler";
import { calculerEmpreinte, empreinteIntegration, estEmpreinte } from "@/lib/server/empreintes";
import {
  ATTENTE_APRES_LIMITE_S,
  TAILLE_MAX_CORPS,
  accesAutorise,
  choisirCategorie,
  normaliserNom,
  objetDepuisDescription,
  traiterDemandeN8n,
  verifierDemandeN8n,
  type DependancesN8n,
  type DepotIntegration,
} from "@/lib/server/integration-n8n";
import * as route from "@/app/api/integrations/demandes/route";

// Lien N8N → application, version 1 : POST /api/integrations/demandes.
// Aucun accès réseau ni base : les catégories et l'enregistrement sont
// simulés (dépendances injectées dans traiterDemandeN8n).

const ADRESSE = "http://localhost:3000/api/integrations/demandes";
// Secret de test, fabriqué ici : 48 caractères, aucune valeur réelle.
const SECRET = "test-".repeat(9) + "abc";
const ENV = { SUPABASE_ENVIRONNEMENT: "developpement", INTEGRATION_N8N_SECRET: SECRET };
const EMPREINTE = "e".repeat(64);

const COMMERCIAL: Categorie = { id: "11111111-1111-4111-8111-111111111111", nom: "Commercial" };
const SUPPORT: Categorie = { id: "22222222-2222-4222-8222-222222222222", nom: "Support" };
const A_TRIER: Categorie = { id: "33333333-3333-4333-8333-333333333333", nom: "À trier" };

const DEMANDE = {
  cle_envoi: "0b8f5c3e-1a2b-4c3d-9e4f-5a6b7c8d9e0f",
  origine: "workflow",
  nom: "TEST-Sophie Garnier",
  email: " Sophie.Garnier@Example.COM ",
  telephone: "01 23 45 67 89",
  societe: "TEST-Atelier Garnier",
  categorie: "Support",
  objet: "Impression impossible",
  description: "Plus rien ne sort de l'imprimante depuis ce matin.",
  consentement: true,
  execution: "4217",
};

type Appel = { donnees: DonneesDepot; empreinte: string; emailRecu: string };

function simuler(
  options: {
    categories?: Categorie[] | null;
    depot?: Resultat<DepotIntegration>;
    empreinte?: string | null;
    env?: Record<string, string | undefined>;
  } = {},
) {
  const appels: Appel[] = [];
  const deps: DependancesN8n = {
    env: options.env ?? ENV,
    lireCategories: async () =>
      options.categories === null
        ? { ok: false, code: "ERREUR_INATTENDUE", message: "" }
        : { ok: true, donnees: options.categories ?? [COMMERCIAL, SUPPORT, A_TRIER] },
    empreinte: () => (options.empreinte === undefined ? EMPREINTE : options.empreinte),
    deposer: async (donnees, empreinte, emailRecu) => {
      appels.push({ donnees, empreinte, emailRecu });
      return options.depot ?? { ok: true, donnees: { reference: "NOVA-2026-0042", nouvelle: true } };
    },
  };
  return { deps, appels };
}

function requete(
  corps: unknown = DEMANDE,
  options: { secret?: string | null; methode?: string; brut?: string } = {},
): Request {
  const entetes = new Headers({ "content-type": "application/json" });
  const secret = options.secret === undefined ? SECRET : options.secret;
  if (secret !== null) entetes.set("authorization", `Bearer ${secret}`);
  const methode = options.methode ?? "POST";
  return new Request(ADRESSE, {
    method: methode,
    headers: entetes,
    body: methode === "POST" ? (options.brut ?? JSON.stringify(corps)) : undefined,
  });
}

/** Valeurs de la demande qui ne doivent apparaître dans aucune réponse ni trace. */
const DONNEES_DU_CLIENT = [
  "Sophie",
  "Garnier",
  "sophie.garnier@example.com",
  "01 23 45 67 89",
  "Atelier",
  "Impression impossible",
  "Plus rien ne sort",
];

afterEach(() => {
  vi.restoreAllMocks();
});

describe("secret partagé", () => {
  it("sans en-tête Authorization → 401 ACCES_REFUSE, rien n'est enregistré", async () => {
    const { deps, appels } = simuler();
    const reponse = await traiterDemandeN8n(requete(DEMANDE, { secret: null }), deps);
    expect(reponse.status).toBe(401);
    expect(await reponse.json()).toEqual({ ok: false, code: "ACCES_REFUSE" });
    expect(appels).toHaveLength(0);
  });

  it("secret faux → 401 ACCES_REFUSE, rien n'est enregistré", async () => {
    const { deps, appels } = simuler();
    const reponse = await traiterDemandeN8n(requete(DEMANDE, { secret: `${SECRET}x` }), deps);
    expect(reponse.status).toBe(401);
    expect(await reponse.json()).toEqual({ ok: false, code: "ACCES_REFUSE" });
    expect(appels).toHaveLength(0);
  });

  it("le secret est refusé hors du schéma Bearer", () => {
    expect(accesAutorise(SECRET, ENV)).toBe(false);
    expect(accesAutorise(`Basic ${SECRET}`, ENV)).toBe(false);
    expect(accesAutorise("Bearer ", ENV)).toBe(false);
    expect(accesAutorise(`Bearer ${SECRET}`, ENV)).toBe(true);
  });

  it("secret absent côté serveur → 401 pour tout le monde (route fermée)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    for (const valeur of [undefined, "", "   "]) {
      const env = { ...ENV, INTEGRATION_N8N_SECRET: valeur };
      const { deps, appels } = simuler({ env });
      for (const secret of [null, "", SECRET, "undefined"]) {
        const reponse = await traiterDemandeN8n(requete(DEMANDE, { secret }), deps);
        expect(reponse.status).toBe(401);
      }
      expect(appels).toHaveLength(0);
    }
  });

  it("secret trop court côté serveur (31 caractères) → 401, même avec ce secret", async () => {
    const erreurs = vi.spyOn(console, "error").mockImplementation(() => {});
    const court = "c".repeat(31);
    const { deps, appels } = simuler({ env: { ...ENV, INTEGRATION_N8N_SECRET: court } });
    const reponse = await traiterDemandeN8n(requete(DEMANDE, { secret: court }), deps);
    expect(reponse.status).toBe(401);
    expect(await reponse.json()).toEqual({ ok: false, code: "ACCES_REFUSE" });
    expect(appels).toHaveLength(0);
    // La cause est tracée, sans la valeur.
    expect(erreurs.mock.calls.flat().join(" ")).not.toContain(court);
    // 32 caractères : accepté.
    const juste = "c".repeat(32);
    expect(accesAutorise(`Bearer ${juste}`, { INTEGRATION_N8N_SECRET: juste })).toBe(true);
  });

  it("le secret est vérifié avant la lecture du corps", async () => {
    const { deps } = simuler();
    const reponse = await traiterDemandeN8n(requete(null, { secret: "faux", brut: "{pas du json" }), deps);
    expect(reponse.status).toBe(401);
  });
});

describe("corps de la requête", () => {
  it.each([
    ["JSON illisible", "{pas du json"],
    ["tableau", "[]"],
    ["texte", '"bonjour"'],
    ["vide", ""],
  ])("%s → 400 DONNEES_INVALIDES sans champ", async (_nom, brut) => {
    const { deps, appels } = simuler();
    const reponse = await traiterDemandeN8n(requete(null, { brut }), deps);
    expect(reponse.status).toBe(400);
    expect(await reponse.json()).toEqual({ ok: false, code: "DONNEES_INVALIDES", champs: [] });
    expect(appels).toHaveLength(0);
  });

  it("corps trop gros → 400, rien n'est enregistré", async () => {
    const { deps, appels } = simuler();
    const brut = JSON.stringify({ ...DEMANDE, description: "a".repeat(TAILLE_MAX_CORPS) });
    const reponse = await traiterDemandeN8n(requete(null, { brut }), deps);
    expect(reponse.status).toBe(400);
    expect(await reponse.json()).toEqual({ ok: false, code: "DONNEES_INVALIDES", champs: [] });
    expect(appels).toHaveLength(0);
  });

  it("champs manquants ou invalides → 400 avec le nom des champs, jamais leur contenu", async () => {
    const { deps, appels } = simuler();
    const corps = {
      ...DEMANDE,
      cle_envoi: "pas-un-uuid",
      origine: "formulaire",
      nom: "",
      email: "sophie.garnier-sans-arobase",
      telephone: "0".repeat(31),
      categorie: "Juridique",
      execution: "x".repeat(51),
    };
    const reponse = await traiterDemandeN8n(requete(corps), deps);
    expect(reponse.status).toBe(400);
    const json = await reponse.json();
    expect(json.ok).toBe(false);
    expect(json.code).toBe("DONNEES_INVALIDES");
    expect([...json.champs].sort()).toEqual(
      ["categorie", "cle_envoi", "email", "execution", "nom", "origine", "telephone"].sort(),
    );
    expect(JSON.stringify(json)).not.toContain("sans-arobase");
    expect(appels).toHaveLength(0);
  });

  it("mêmes longueurs maximales que le formulaire public", () => {
    const refuse = (modifs: Record<string, unknown>) => {
      const resultat = verifierDemandeN8n({ ...DEMANDE, ...modifs });
      return resultat.ok ? [] : resultat.champs;
    };
    expect(refuse({ nom: "n".repeat(151) })).toEqual(["nom"]);
    expect(refuse({ societe: "s".repeat(151) })).toEqual(["societe"]);
    expect(refuse({ objet: "o".repeat(151) })).toEqual(["objet"]);
    expect(refuse({ description: "d".repeat(5001) })).toEqual(["description"]);
    expect(refuse({ email: `${"a".repeat(250)}@example.com` })).toEqual(["email"]);
    expect(refuse({ nom: "n".repeat(150), description: "d".repeat(5000) })).toEqual([]);
  });

  it("description absente et objet absent → seule la description est signalée", () => {
    const { objet: _objet, description: _description, ...sans } = DEMANDE;
    void _objet;
    void _description;
    const resultat = verifierDemandeN8n(sans);
    expect(resultat).toEqual({ ok: false, champs: ["description"] });
  });

  it.each([false, "true", 1, null, undefined])(
    "consentement %j → 400 sur le champ consentement",
    async (consentement) => {
      const { deps, appels } = simuler();
      const reponse = await traiterDemandeN8n(requete({ ...DEMANDE, consentement }), deps);
      expect(reponse.status).toBe(400);
      expect(await reponse.json()).toEqual({
        ok: false,
        code: "DONNEES_INVALIDES",
        champs: ["consentement"],
      });
      expect(appels).toHaveLength(0);
    },
  );

  it("téléphone, société et exécution facultatifs ; email mis en minuscules", async () => {
    const { deps, appels } = simuler();
    const { telephone: _t, societe: _s, execution: _e, ...corps } = DEMANDE;
    void _t;
    void _s;
    void _e;
    const reponse = await traiterDemandeN8n(requete(corps), deps);
    expect(reponse.status).toBe(201);
    expect(appels[0].donnees).toEqual({
      cle_envoi: DEMANDE.cle_envoi,
      nom: "TEST-Sophie Garnier",
      email: "sophie.garnier@example.com",
      telephone: null,
      societe: null,
      categorie_id: SUPPORT.id,
      objet: "Impression impossible",
      description: DEMANDE.description,
      consentement: true,
    });
    expect(appels[0].emailRecu).toBe(DEMANDE.email);
  });

  it("numéro d'exécution en nombre accepté ; avec des caractères libres refusé", () => {
    expect(verifierDemandeN8n({ ...DEMANDE, execution: 4217 })).toMatchObject({
      ok: true,
      donnees: { execution: "4217" },
    });
    expect(verifierDemandeN8n({ ...DEMANDE, execution: "4217\nfaux" })).toEqual({
      ok: false,
      champs: ["execution"],
    });
  });
});

describe("objet déduit de la description", () => {
  it("objet absent → les 150 premiers caractères de la description", async () => {
    const { deps, appels } = simuler();
    const description = `${"é".repeat(149)}😀 la suite n'est pas dans l'objet`;
    const { objet: _objet, ...sansObjet } = DEMANDE;
    void _objet;
    const reponse = await traiterDemandeN8n(requete({ ...sansObjet, description }), deps);
    expect(reponse.status).toBe(201);
    // Un emoji compte pour un caractère, comme en base.
    expect(appels[0].donnees.objet).toBe(`${"é".repeat(149)}😀`);
    expect(appels[0].donnees.description).toBe(description);
  });

  it("objet vide ou nul → déduit aussi ; description courte gardée entière", () => {
    for (const objet of ["", "   ", null]) {
      const resultat = verifierDemandeN8n({ ...DEMANDE, objet });
      expect(resultat).toMatchObject({ ok: true, donnees: { objet: DEMANDE.description } });
    }
    expect(objetDepuisDescription("  court  ")).toBe("court");
  });
});

describe("correspondance des catégories", () => {
  it("sans tenir compte des accents ni de la casse", async () => {
    const actives = [
      { id: COMMERCIAL.id, nom: "COMMERCIAL" },
      { id: SUPPORT.id, nom: "Sûpport" },
      { id: A_TRIER.id, nom: "a trier" },
    ];
    for (const [recue, attendue] of [
      ["commercial", COMMERCIAL.id],
      ["SUPPORT", SUPPORT.id],
      ["À trier", A_TRIER.id],
      ["A  TRIER", A_TRIER.id],
    ]) {
      const { deps, appels } = simuler({ categories: actives });
      const reponse = await traiterDemandeN8n(requete({ ...DEMANDE, categorie: recue }), deps);
      expect(reponse.status).toBe(201);
      expect(appels[0].donnees.categorie_id).toBe(attendue);
    }
    expect(normaliserNom("  À   Trier ")).toBe("a trier");
  });

  it("catégorie reçue absente de l'application → « À trier »", () => {
    expect(choisirCategorie([COMMERCIAL, A_TRIER], "Administratif")).toEqual(A_TRIER);
    expect(choisirCategorie([COMMERCIAL, A_TRIER], "Commercial")).toEqual(COMMERCIAL);
  });

  it("catégories livrées avec l'application : correspondance, puis « Autre » en dernier repli", () => {
    const info: Categorie = { id: "44444444-4444-4444-8444-444444444444", nom: "Demande d'information" };
    const technique: Categorie = { id: "55555555-5555-4555-8555-555555555555", nom: "Problème technique" };
    const admin: Categorie = { id: "66666666-6666-4666-8666-666666666666", nom: "Question administrative" };
    const autre: Categorie = { id: "77777777-7777-4777-8777-777777777777", nom: "Autre" };
    const livrees = [info, technique, admin, autre];
    expect(choisirCategorie(livrees, "Commercial")).toEqual(info);
    expect(choisirCategorie(livrees, "Support")).toEqual(technique);
    expect(choisirCategorie(livrees, "Administratif")).toEqual(admin);
    expect(choisirCategorie(livrees, "À trier")).toEqual(autre);
    // Catégorie de la correspondance désactivée : « Autre ».
    expect(choisirCategorie([info, autre], "Support")).toEqual(autre);
    // Une catégorie du même nom passe avant la correspondance.
    expect(choisirCategorie([...livrees, SUPPORT], "Support")).toEqual(SUPPORT);
  });

  it("catégorie inconnue sans « À trier » → 400 CATEGORIE_INVALIDE, rien n'est enregistré", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { deps, appels } = simuler({ categories: [COMMERCIAL] });
    const reponse = await traiterDemandeN8n(requete({ ...DEMANDE, categorie: "Support" }), deps);
    expect(reponse.status).toBe(400);
    expect(await reponse.json()).toEqual({ ok: false, code: "CATEGORIE_INVALIDE" });
    expect(appels).toHaveLength(0);
  });
});

describe("enregistrement et réponses", () => {
  it("demande créée → 201 avec la référence seulement", async () => {
    vi.spyOn(console, "info").mockImplementation(() => {});
    const { deps, appels } = simuler();
    const reponse = await traiterDemandeN8n(requete(), deps);
    expect(reponse.status).toBe(201);
    expect(reponse.headers.get("cache-control")).toBe("no-store");
    expect(await reponse.json()).toEqual({ ok: true, reference: "NOVA-2026-0042" });
    expect(appels).toHaveLength(1);
    expect(appels[0].empreinte).toBe(EMPREINTE);
  });

  it("même cle_envoi déjà reçue → 200 avec deja_recue", async () => {
    vi.spyOn(console, "info").mockImplementation(() => {});
    const { deps } = simuler({
      depot: { ok: true, donnees: { reference: "NOVA-2026-0042", nouvelle: false } },
    });
    const reponse = await traiterDemandeN8n(requete(), deps);
    expect(reponse.status).toBe(200);
    expect(await reponse.json()).toEqual({ ok: true, reference: "NOVA-2026-0042", deja_recue: true });
  });

  it("limite d'envois → 429 TROP_D_ENVOIS avec Retry-After", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { deps } = simuler({ depot: { ok: false, code: "TROP_D_ENVOIS", message: "" } });
    const reponse = await traiterDemandeN8n(requete(), deps);
    expect(reponse.status).toBe(429);
    expect(reponse.headers.get("retry-after")).toBe(String(ATTENTE_APRES_LIMITE_S));
    expect(await reponse.json()).toEqual({ ok: false, code: "TROP_D_ENVOIS" });
  });

  it.each([
    ["DONNEES_INVALIDES", 400, { ok: false, code: "DONNEES_INVALIDES", champs: [] }],
    ["CONSENTEMENT_REQUIS", 400, { ok: false, code: "DONNEES_INVALIDES", champs: ["consentement"] }],
    ["CATEGORIE_INVALIDE", 400, { ok: false, code: "CATEGORIE_INVALIDE" }],
    ["ERREUR_INATTENDUE", 500, { ok: false, code: "ERREUR_INATTENDUE" }],
    ["DROIT_INSUFFISANT", 500, { ok: false, code: "ERREUR_INATTENDUE" }],
  ] as const)("refus %s de la base → %i", async (code, statut, corps) => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { deps } = simuler({ depot: { ok: false, code, message: "message jamais renvoyé" } });
    const reponse = await traiterDemandeN8n(requete(), deps);
    expect(reponse.status).toBe(statut);
    expect(await reponse.json()).toEqual(corps);
  });

  it("catégories illisibles, empreinte impossible ou exception → 500 ERREUR_INATTENDUE", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const cas = [simuler({ categories: null }), simuler({ empreinte: null }), simuler()];
    cas[2].deps.deposer = async () => {
      throw new Error("TEST-Sophie Garnier : base injoignable");
    };
    for (const { deps } of cas) {
      const reponse = await traiterDemandeN8n(requete(), deps);
      expect(reponse.status).toBe(500);
      expect(await reponse.json()).toEqual({ ok: false, code: "ERREUR_INATTENDUE" });
    }
  });

  it("aucune réponse ni trace ne contient une donnée du client", async () => {
    const traces: string[] = [];
    for (const niveau of ["info", "warn", "error", "log"] as const) {
      vi.spyOn(console, niveau).mockImplementation((...elements: unknown[]) => {
        traces.push(elements.map(String).join(" "));
      });
    }
    const exception = simuler();
    exception.deps.deposer = async () => {
      throw new Error("TEST-Sophie Garnier : base injoignable");
    };
    const reponses = [
      await traiterDemandeN8n(requete(), simuler().deps),
      await traiterDemandeN8n(
        requete(),
        simuler({ depot: { ok: true, donnees: { reference: "NOVA-2026-0042", nouvelle: false } } }).deps,
      ),
      await traiterDemandeN8n(requete({ ...DEMANDE, consentement: false, nom: "" }), simuler().deps),
      await traiterDemandeN8n(requete({ ...DEMANDE, email: "Sophie Garnier" }), simuler().deps),
      await traiterDemandeN8n(requete(DEMANDE, { secret: "faux" }), simuler().deps),
      await traiterDemandeN8n(requete(), simuler({ categories: [COMMERCIAL] }).deps),
      await traiterDemandeN8n(
        requete(),
        simuler({ depot: { ok: false, code: "TROP_D_ENVOIS", message: "" } }).deps,
      ),
      await traiterDemandeN8n(requete(), exception.deps),
    ];
    expect(reponses.map((reponse) => reponse.status)).toEqual([201, 200, 400, 400, 401, 400, 429, 500]);

    const cles = new Set<string>();
    const textes: string[] = [...traces];
    for (const reponse of reponses) {
      const json = await reponse.json();
      Object.keys(json).forEach((cle) => cles.add(cle));
      textes.push(JSON.stringify(json), JSON.stringify([...reponse.headers.entries()]));
    }
    expect([...cles].sort()).toEqual(["champs", "code", "deja_recue", "ok", "reference"]);
    for (const texte of textes) {
      for (const donnee of DONNEES_DU_CLIENT) {
        expect(texte.toLowerCase()).not.toContain(donnee.toLowerCase());
      }
      expect(texte).not.toContain(SECRET);
    }
    // L'origine et le numéro d'exécution ne sont écrits que dans la trace.
    expect(traces.some((trace) => trace.includes("origine=workflow execution=4217"))).toBe(true);
  });
});

describe("empreinte de l'intégration", () => {
  it("fixe, au format attendu par la base, différente d'une empreinte d'IP", () => {
    const env = { SUPABASE_ENVIRONNEMENT: "production", HMAC_SECRET: "cle-de-test-".repeat(4) };
    const empreinte = empreinteIntegration("n8n", env);
    expect(estEmpreinte(empreinte)).toBe(true);
    expect(empreinteIntegration("n8n", env)).toBe(empreinte);
    expect(empreinte).toBe(calculerEmpreinte("integration", "n8n", env.HMAC_SECRET));
    expect(empreinte).not.toBe(calculerEmpreinte("ip", "n8n", env.HMAC_SECRET));
  });

  it("sans HMAC_SECRET en production → null (la route répond 500)", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(empreinteIntegration("n8n", { SUPABASE_ENVIRONNEMENT: "production" })).toBeNull();
  });
});

describe("route app/api/integrations/demandes", () => {
  it.each(["GET", "HEAD", "PUT", "PATCH", "DELETE", "OPTIONS"] as const)(
    "méthode %s → 405 avec Allow: POST",
    async (methode) => {
      const reponse = await route[methode]();
      expect(reponse.status).toBe(405);
      expect(reponse.headers.get("allow")).toBe("POST");
      expect(await reponse.text()).toBe("");
    },
  );

  it("traiterDemandeN8n refuse aussi une autre méthode", async () => {
    const { deps, appels } = simuler();
    const reponse = await traiterDemandeN8n(requete(DEMANDE, { methode: "GET" }), deps);
    expect(reponse.status).toBe(405);
    expect(appels).toHaveLength(0);
  });

  it("POST sans secret → 401, avant tout accès à la base", async () => {
    const reponse = await route.POST(requete(DEMANDE, { secret: null }));
    expect(reponse.status).toBe(401);
    expect(await reponse.json()).toEqual({ ok: false, code: "ACCES_REFUSE" });
  });
});
