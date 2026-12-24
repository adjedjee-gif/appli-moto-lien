// Page web de retour du lien de confirmation (mail ouvert sur un appareil sans l'appli).
// Fonctions pures, testees par packages/shared/src/pageLien.test.ts ; la page (index.html) ne fait que les appeler.

/** Lien profond de l'appli : la page lui passe seulement le code. */
export const SCHEMA_APPLI = 'applimoto://connexion';

const TEXTES = {
  fr: {
    titre: 'Compte confirmé',
    ok: 'Votre adresse est confirmée. Ouvrez l’appli sur votre téléphone et connectez-vous avec votre adresse et votre mot de passe.',
    bouton: 'Ouvrir l’appli',
    aide: 'Le bouton ne marche que sur le téléphone où l’appli est installée.',
    erreurTitre: 'Lien plus valable',
    erreur: 'Ce lien a déjà servi ou a expiré. Si votre compte est déjà confirmé, connectez-vous simplement dans l’appli. Sinon, demandez un nouveau lien depuis l’appli.',
  },
  en: {
    titre: 'Account confirmed',
    ok: 'Your address is confirmed. Open the app on your phone and sign in with your address and password.',
    bouton: 'Open the app',
    aide: 'The button only works on the phone where the app is installed.',
    erreurTitre: 'Link no longer valid',
    erreur: 'This link has already been used or has expired. If your account is already confirmed, just sign in in the app. Otherwise, request a new link from the app.',
  },
  de: {
    titre: 'Konto bestätigt',
    ok: 'Ihre Adresse ist bestätigt. Öffnen Sie die App auf Ihrem Telefon und melden Sie sich mit Adresse und Passwort an.',
    bouton: 'App öffnen',
    aide: 'Die Schaltfläche funktioniert nur auf dem Telefon, auf dem die App installiert ist.',
    erreurTitre: 'Link nicht mehr gültig',
    erreur: 'Dieser Link wurde bereits verwendet oder ist abgelaufen. Ist Ihr Konto schon bestätigt, melden Sie sich einfach in der App an. Andernfalls fordern Sie in der App einen neuen Link an.',
  },
};

/** Premiere langue prise en charge parmi celles du navigateur ; anglais par defaut. */
export function choisirLangue(langues) {
  for (const l of langues ?? []) {
    const code = String(l).slice(0, 2).toLowerCase();
    if (code in TEXTES) return code;
  }
  return 'en';
}

export const textes = (langue) => TEXTES[langue] ?? TEXTES.en;

/**
 * Lit le retour de Supabase : 'ok' avec un code a usage unique (?code=...), utilisable seulement par l'appareil qui
 * a fait la demande ; 'erreur' si Supabase signale un echec (#error=... ou ?error=...), 'vide' sinon. Une session
 * toute faite dans le fragment (#access_token=...) n'est jamais transmise a l'appli.
 */
export function lireRetour(fragment, requete = '') {
  const f = new URLSearchParams(String(fragment ?? '').replace(/^#/, ''));
  const q = new URLSearchParams(String(requete ?? '').replace(/^\?/, ''));
  if (f.get('error') || f.get('error_code') || q.get('error') || q.get('error_code')) return { etat: 'erreur' };
  const code = q.get('code');
  if (code) return { etat: 'ok', lienAppli: `${SCHEMA_APPLI}?code=${encodeURIComponent(code)}` };
  return { etat: 'vide' };
}
