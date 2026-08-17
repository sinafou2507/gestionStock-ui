export interface Parametrage {
  [groupe: string]: {
    [cle: string]: string | null;
  };
}

export interface ParametrageDefaults {
  entreprise: {
    entreprise_nom: string;
    entreprise_adresse: string;
    entreprise_telephone: string;
    entreprise_email: string;
    entreprise_siret: string;
    entreprise_logo: string;
    entreprise_devise: string;
  };
  facturation: {
    facturation_tva: string;
    facturation_conditions_paiement: string;
    facturation_mentions_legales: string;
    facturation_prefixe_facture: string;
    facturation_infos_bancaires: string;
  };
  stock: {
    stock_seuil_alerte: string;
    stock_alertes_email: string;
    stock_frequence_verification: string;
  };
  notifications: {
    notifications_actives: string;
    notifications_polling: string;
    notifications_stock_bas: string;
    notifications_nouvelles_commandes: string;
    notifications_factures_impayees: string;
  };
  securite: {
    securite_duree_session: string;
    securite_changement_mdp: string;
    securite_longueur_mdp: string;
  };
}
