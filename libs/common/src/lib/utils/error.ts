const GENERIC_ERROR_MESSAGE =
  "Une erreur est survenue. Veuillez réessayer dans quelques instants.";
const NETWORK_ERROR_MESSAGE =
  "Connexion impossible. Vérifiez votre connexion internet.";

// fetch rejects with a TypeError when the request never reaches the server.
export function getDisplayErrorMessage(error: unknown) {
  if (error instanceof TypeError) {
    return NETWORK_ERROR_MESSAGE;
  }

  return GENERIC_ERROR_MESSAGE;
}
