import {
  dependancesReelles,
  methodeNonPermise,
  traiterDemandeN8n,
} from "@/lib/server/integration-n8n";

// Lien N8N → application, version 1 : `POST /api/integrations/demandes`
// (docs/conception/specifications-integration.md, chapitre 10). Toute la
// logique est dans lib/server/integration-n8n.ts.
//
// Cette adresse n'est pas dans le `matcher` de proxy.ts : aucune règle de
// session de l'espace équipe ne s'y applique. Le seul contrôle d'accès est le
// secret partagé (en-tête `Authorization: Bearer …`).

export async function POST(requete: Request): Promise<Response> {
  return traiterDemandeN8n(requete, dependancesReelles());
}

// Toute autre méthode : 405, sans corps.
export const GET = methodeNonPermise;
export const HEAD = methodeNonPermise;
export const PUT = methodeNonPermise;
export const PATCH = methodeNonPermise;
export const DELETE = methodeNonPermise;
export const OPTIONS = methodeNonPermise;
