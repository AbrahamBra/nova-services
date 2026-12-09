import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { LigneDemande } from "@/lib/demandes";

// Rendu de l'âge et de « En retard » dans la liste des demandes, sans base :
// `maintenant` est fixé, les lignes sont données à la main.

vi.mock("next/link", () => ({
  default: ({ href, children, className }: Record<string, unknown>) => (
    <a href={String(href)} className={className as string | undefined}>
      {children as React.ReactNode}
    </a>
  ),
}));

import { ListeDemandes } from "@/components/nova/liste-demandes";

// Jeudi 03/12/2026 à 10:00 à Paris.
const MAINTENANT = new Date("2026-12-03T09:00:00Z");

function ligne(i: number, modifs: Partial<LigneDemande> = {}): LigneDemande {
  return {
    id: `id-${i}`,
    reference: `NOVA-2026-${String(i).padStart(4, "0")}`,
    // Lundi 30/11/2026 à 10:00 à Paris : 3 jours ouvrés avant MAINTENANT.
    creeLe: "2026-11-30T09:00:00Z",
    nom: "Sophie Garnier",
    societe: null,
    objet: `Objet ${i}`,
    categorie: "Problème technique",
    canal: "formulaire",
    statut: "nouvelle",
    priorite: "normale",
    responsable: null,
    ...modifs,
  };
}

function rendre(lignes: LigneDemande[]): string {
  return renderToStaticMarkup(<ListeDemandes lignes={lignes} maintenant={MAINTENANT} />);
}

describe("liste des demandes — âge et « En retard »", () => {
  it("Nouvelle sans responsable depuis 3 jours ouvrés : âge et « En retard » en toutes lettres", () => {
    const html = rendre([ligne(1)]);
    // Tableau et carte du téléphone : deux fois chacun.
    expect(html.match(/data-age="3"/g)).toHaveLength(2);
    expect(html.match(/<span aria-hidden="true">3 j ouvrés<\/span>/g)).toHaveLength(2);
    expect(html.match(/<span class="sr-only">En attente depuis 3 jours ouvrés<\/span>/g)).toHaveLength(2);
    expect(html.match(/data-retard="oui"[^>]*>En retard</g)).toHaveLength(2);
    // Toujours 9 colonnes : l'âge est dans la cellule « Date ».
    expect(html.match(/<th\b/g)).toHaveLength(9);
    expect(html.match(/<td\b/g)).toHaveLength(9);
    expect(html).toContain("30/11/2026 à 10:00");
  });

  it("Nouvelle depuis exactement 2 jours ouvrés : âge, sans « En retard »", () => {
    // Déposée le mardi 01/12/2026.
    const html = rendre([ligne(2, { creeLe: "2026-12-01T09:00:00Z" })]);
    expect(html.match(/data-age="2"/g)).toHaveLength(2);
    expect(html).toContain("2 j ouvrés");
    expect(html).not.toContain("En retard");
    expect(html).not.toContain("data-retard");
  });

  it("En cours : âge, jamais « En retard »", () => {
    const html = rendre([ligne(3, { statut: "en_cours", responsable: "Karim Benali" })]);
    expect(html.match(/data-age="3"/g)).toHaveLength(2);
    expect(html).not.toContain("En retard");
  });

  it("Traitée : ni âge ni « En retard »", () => {
    const html = rendre([ligne(4, { statut: "traitee", responsable: "Karim Benali" })]);
    expect(html).not.toContain("data-age");
    expect(html).not.toContain("j ouvré");
    expect(html).not.toContain("En retard");
    expect(html).toContain("30/11/2026 à 10:00");
  });

  it("déposée aujourd'hui : « 0 j ouvré »", () => {
    const html = rendre([ligne(5, { creeLe: "2026-12-03T07:00:00Z" })]);
    expect(html).toContain("0 j ouvré<");
    expect(html).not.toContain("En retard");
  });
});
