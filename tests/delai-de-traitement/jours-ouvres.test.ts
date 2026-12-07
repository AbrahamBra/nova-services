import { describe, expect, it } from "vitest";
import {
  DELAI_JOURS_OUVRES,
  ageDemande,
  joursOuvresEcoules,
  libelleAge,
  libelleAgeComplet,
} from "@/lib/delai-de-traitement";

// Âge des demandes en jours ouvrés (lib/delai-de-traitement.ts), sans base.
// Repères de calendrier : lundi 30/11/2026, vendredi 04/12/2026, samedi
// 05/12, dimanche 06/12, lundi 07/12. Paris est à UTC+1 en hiver, UTC+2 en été.

const d = (iso: string) => new Date(iso);

describe("joursOuvresEcoules — du lundi au vendredi, à l'heure de Paris", () => {
  it("même jour : 0", () => {
    // Lundi 08:00 → lundi 23:59 à Paris.
    expect(joursOuvresEcoules("2026-11-30T07:00:00Z", d("2026-11-30T22:59:00Z"))).toBe(0);
    expect(joursOuvresEcoules("2026-11-30T07:00:00Z", d("2026-11-30T07:00:00Z"))).toBe(0);
  });

  it("le lendemain ouvré : 1, quelle que soit l'heure", () => {
    // Lundi 08:00 → mardi 00:05 à Paris.
    expect(joursOuvresEcoules("2026-11-30T07:00:00Z", d("2026-11-30T23:05:00Z"))).toBe(1);
    // Lundi 08:00 → mardi 23:59 à Paris.
    expect(joursOuvresEcoules("2026-11-30T07:00:00Z", d("2026-12-01T22:59:00Z"))).toBe(1);
  });

  it("le jour est celui de Paris, pas celui d'UTC", () => {
    // Hiver : lundi 23:30 → mardi 00:30 à Paris (le même jour en UTC).
    expect(joursOuvresEcoules("2026-11-30T22:30:00Z", d("2026-11-30T23:30:00Z"))).toBe(1);
    // Été : lundi 06/07 à 23:30 UTC, c'est déjà mardi 01:30 à Paris.
    expect(joursOuvresEcoules("2026-07-06T23:30:00Z", d("2026-07-07T10:00:00Z"))).toBe(0);
  });

  it("week-end entier : 0", () => {
    // Samedi 00:10 → dimanche 23:50 à Paris.
    expect(joursOuvresEcoules("2026-12-04T23:10:00Z", d("2026-12-06T22:50:00Z"))).toBe(0);
    // Vendredi 10:00 → dimanche 23:50 à Paris.
    expect(joursOuvresEcoules("2026-12-04T09:00:00Z", d("2026-12-06T22:50:00Z"))).toBe(0);
  });

  it("vendredi soir → lundi matin : 1", () => {
    // Vendredi 18:00 → lundi 09:00 à Paris.
    expect(joursOuvresEcoules("2026-12-04T17:00:00Z", d("2026-12-07T08:00:00Z"))).toBe(1);
    // Déposée le samedi ou le dimanche : le lundi compte aussi pour 1.
    expect(joursOuvresEcoules("2026-12-05T10:00:00Z", d("2026-12-07T08:00:00Z"))).toBe(1);
    expect(joursOuvresEcoules("2026-12-06T10:00:00Z", d("2026-12-07T08:00:00Z"))).toBe(1);
  });

  it("passage à l'heure d'été (dimanche 29/03/2026)", () => {
    // Vendredi 27/03 à 18:00 (UTC+1) → dimanche 29/03 à 23:30 (UTC+2) : 0.
    expect(joursOuvresEcoules("2026-03-27T17:00:00Z", d("2026-03-29T21:30:00Z"))).toBe(0);
    // → lundi 30/03 à 00:30 à Paris (dimanche 22:30 UTC) : 1.
    expect(joursOuvresEcoules("2026-03-27T17:00:00Z", d("2026-03-29T22:30:00Z"))).toBe(1);
    // Une semaine entière autour du changement : 5.
    expect(joursOuvresEcoules("2026-03-25T11:00:00Z", d("2026-04-01T10:00:00Z"))).toBe(5);
  });

  it("passage à l'heure d'hiver (dimanche 25/10/2026)", () => {
    // Vendredi 23/10 à 18:00 (UTC+2) → dimanche 25/10 à 23:30 (UTC+1) : 0.
    expect(joursOuvresEcoules("2026-10-23T16:00:00Z", d("2026-10-25T22:30:00Z"))).toBe(0);
    // → lundi 26/10 à 00:30 à Paris (dimanche 23:30 UTC) : 1.
    expect(joursOuvresEcoules("2026-10-23T16:00:00Z", d("2026-10-25T23:30:00Z"))).toBe(1);
    // Une semaine entière autour du changement : 5.
    expect(joursOuvresEcoules("2026-10-21T10:00:00Z", d("2026-10-28T11:00:00Z"))).toBe(5);
  });

  it("plusieurs semaines : 5 jours ouvrés par semaine", () => {
    // Lundi 30/11 → lundi 14/12.
    expect(joursOuvresEcoules("2026-11-30T09:00:00Z", d("2026-12-14T09:00:00Z"))).toBe(10);
    // Mercredi 02/12 → mardi 22/12 : 2 semaines (10) + jeu., ven., lun., mar. (4).
    expect(joursOuvresEcoules("2026-12-02T09:00:00Z", d("2026-12-22T09:00:00Z"))).toBe(14);
  });

  it("date de départ dans le futur : 0, jamais négatif", () => {
    expect(joursOuvresEcoules("2026-12-14T09:00:00Z", d("2026-11-30T09:00:00Z"))).toBe(0);
    expect(joursOuvresEcoules("2026-12-01T09:00:00Z", d("2026-11-30T09:00:00Z"))).toBe(0);
  });

  it("les jours fériés ne sont pas pris en compte (limite connue)", () => {
    // Vendredi 25/12/2026 (Noël) compte comme un jour ouvré.
    expect(joursOuvresEcoules("2026-12-24T09:00:00Z", d("2026-12-25T09:00:00Z"))).toBe(1);
  });

  it("accepte une Date ou un texte ; refuse une date invalide", () => {
    expect(joursOuvresEcoules(d("2026-11-30T07:00:00Z"), d("2026-12-01T07:00:00Z"))).toBe(1);
    expect(() => joursOuvresEcoules("pas une date", d("2026-12-01T07:00:00Z"))).toThrow(RangeError);
    expect(() => joursOuvresEcoules("2026-11-30T07:00:00Z", new Date(Number.NaN))).toThrow(
      RangeError,
    );
  });
});

describe("ageDemande — délai de prise en charge de 2 jours ouvrés (SM-6)", () => {
  // Déposée le lundi 30/11/2026 à 10:00 à Paris.
  const nouvelle = { statut: "nouvelle", creeLe: "2026-11-30T09:00:00Z", sansResponsable: true } as const;

  it("le délai est de 2 jours ouvrés", () => {
    expect(DELAI_JOURS_OUVRES).toBe(2);
  });

  it("exactement 2 jours ouvrés : pas en retard", () => {
    // Mercredi 02/12 à 23:59:59 à Paris.
    expect(ageDemande(nouvelle, d("2026-12-02T22:59:59Z"))).toEqual({ jours: 2, enRetard: false });
  });

  it("juste au-delà : en retard", () => {
    // Jeudi 03/12 à 00:00:00 à Paris.
    expect(ageDemande(nouvelle, d("2026-12-02T23:00:00Z"))).toEqual({ jours: 3, enRetard: true });
  });

  it("le week-end ne met pas en retard : vendredi → mardi = 2 jours ouvrés", () => {
    const duVendredi = { ...nouvelle, creeLe: "2026-12-04T17:00:00Z" };
    expect(ageDemande(duVendredi, d("2026-12-08T22:59:00Z"))).toEqual({ jours: 2, enRetard: false });
    expect(ageDemande(duVendredi, d("2026-12-08T23:00:00Z"))).toEqual({ jours: 3, enRetard: true });
  });

  it("demande traitée : rien", () => {
    expect(
      ageDemande({ ...nouvelle, statut: "traitee" }, d("2026-12-14T09:00:00Z")),
    ).toBeNull();
  });

  it("demande En cours : âge affiché, jamais en retard (elle a un responsable)", () => {
    expect(
      ageDemande(
        { statut: "en_cours", creeLe: nouvelle.creeLe, sansResponsable: false },
        d("2026-12-14T09:00:00Z"),
      ),
    ).toEqual({ jours: 10, enRetard: false });
  });

  it("demande Nouvelle avec un responsable : pas en retard", () => {
    expect(
      ageDemande({ ...nouvelle, sansResponsable: false }, d("2026-12-14T09:00:00Z")),
    ).toEqual({ jours: 10, enRetard: false });
  });

  it("date de dépôt dans le futur : 0, pas en retard", () => {
    expect(ageDemande(nouvelle, d("2026-11-01T09:00:00Z"))).toEqual({ jours: 0, enRetard: false });
  });
});

describe("libellés de l'âge", () => {
  it("court : « 3 j ouvrés », singulier pour 0 et 1", () => {
    expect(libelleAge(0)).toBe("0 j ouvré");
    expect(libelleAge(1)).toBe("1 j ouvré");
    expect(libelleAge(2)).toBe("2 j ouvrés");
    expect(libelleAge(3)).toBe("3 j ouvrés");
  });

  it("complet, pour les lecteurs d'écran", () => {
    expect(libelleAgeComplet(1)).toBe("En attente depuis 1 jour ouvré");
    expect(libelleAgeComplet(3)).toBe("En attente depuis 3 jours ouvrés");
  });
});
