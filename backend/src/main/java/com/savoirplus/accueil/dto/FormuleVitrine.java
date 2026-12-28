package com.savoirplus.accueil.dto;

import java.util.List;

/** Formule d'abonnement affichée sur la page publique. Prix en FCFA. */
public record FormuleVitrine(long id, String nom, int prix, int dureeMois, List<String> avantages) {
}
