import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const racine = fileURLToPath(new URL("../../", import.meta.url));
// Fins de ligne normalisées : avec core.autocrlf, les fichiers peuvent être en CRLF.
const lire = (chemin: string) =>
  readFileSync(racine + chemin, "utf8").replace(/\r\n/g, "\n");

const dossier = ".github/workflows/";
const taches = readdirSync(racine + dossier).filter((nom) => nom.endsWith(".yml"));
const surveillance = lire(dossier + "surveillance.yml");
const code = surveillance
  .split("\n")
  .filter((ligne) => !ligne.trim().startsWith("#"))
  .join("\n");

describe("tâche « Surveillance »", () => {
  it("porte le nom « Surveillance » et tourne toutes les 15 minutes, à la main et à chaque modification", () => {
    expect(surveillance).toMatch(/^name: Surveillance$/m);
    expect(code).toMatch(/^ {2}schedule:\n {4}- cron: "7,22,37,52 \* \* \* \*"$/m);
    expect(code).toMatch(/^ {2}workflow_dispatch:$/m);
    expect(code).toMatch(/^ {2}push:\n {4}paths:\n {6}- \.github\/workflows\/surveillance\.yml\n/m);
  });

  it("n'a que le droit de lire les tâches et le dépôt, et n'utilise aucun secret de l'application", () => {
    expect(code).toMatch(/^permissions:\n {2}actions: read\n {2}contents: read\n\n/m);
    expect(code).not.toMatch(/secrets\./);
    expect(code).not.toContain("actions/checkout");
  });

  it("interroge le site public de production et exige le code 200 et le texte du formulaire", () => {
    expect(code).toContain("ADRESSE: https://nova-services-abraham.netlify.app/");
    expect(code).toContain("TEXTE_ATTENDU: Envoyer ma demande");
    expect(code).toContain('[ "$code" = 200 ]');
    expect(code).toContain('grep --quiet --fixed-strings "$TEXTE_ATTENDU"');
  });

  it("essaie trois fois avant d'échouer, puis rend la tâche rouge", () => {
    expect(code).toContain("for essai in 1 2 3; do");
    expect(code).toContain("::error::Le site public ne répond pas correctement après 3 essais");
    expect(code).toMatch(/après 3 essais[^\n]*\n\s+exit 1/);
  });

  it("échoue si la dernière sauvegarde planifiée réussie a 40 heures ou plus", () => {
    expect(code).toContain('AGE_MAXIMAL_HEURES: "40"');
    expect(code).toContain(
      "actions/workflows/sauvegarde-nocturne.yml/runs?event=schedule&per_page=20",
    );
    // Le filtre « status=success » de GitHub a du retard : le tri est fait par la tâche.
    expect(code).not.toContain("status=success");
    expect(code).toContain('select(.conclusion == "success")');
    expect(code).toContain('if [ "$age" -ge "$AGE_MAXIMAL_HEURES" ]; then');
    expect(code).toContain("::error::Aucune sauvegarde planifiée réussie trouvée.");
  });
});

describe("actions GitHub de toutes les tâches", () => {
  // Une étiquette comme « @v4 » peut être déplacée par l'éditeur de l'action :
  // le code exécuté changerait sans modification du dépôt. Une empreinte de
  // commit ne peut pas l'être.
  it("sont épinglées par une empreinte de commit, avec la version en commentaire", () => {
    expect(taches.length).toBeGreaterThanOrEqual(5);
    let nombre = 0;
    for (const nom of taches) {
      for (const ligne of lire(dossier + nom).split("\n")) {
        if (!/^\s*(- )?uses:/.test(ligne)) continue;
        nombre += 1;
        expect(ligne, `${nom} : ${ligne.trim()}`).toMatch(
          /uses: [\w.-]+\/[\w.-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+$/,
        );
      }
    }
    expect(nombre).toBeGreaterThanOrEqual(7);
  });
});
