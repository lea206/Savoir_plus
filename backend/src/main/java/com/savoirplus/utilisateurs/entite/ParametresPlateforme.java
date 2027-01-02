package com.savoirplus.utilisateurs.entite;

import jakarta.persistence.*;

@Entity
@Table(name = "parametres_plateforme")
public class ParametresPlateforme {

    @Id
    private Integer id = 1; // singleton

    @Column(name = "langue_defaut", nullable = false, length = 20)
    private String langueDefaut = "FRANCAIS";

    @Column(name = "theme_defaut", nullable = false, length = 20)
    private String themeDefaut = "CLAIR";

    @Column(name = "qualite_video_defaut", nullable = false, length = 10)
    private String qualiteVideoDefaut = "Q480P";

    @Column(name = "inscriptions_ouvertes", nullable = false)
    private Boolean inscriptionsOuvertes = true;

    @Column(name = "seuil_signalements", nullable = false)
    private Integer seuilSignalements = 3;

    @Column(name = "bloquer_liens_externes", nullable = false)
    private Boolean bloquerLiensExternes = true;

    @Column(name = "filtrer_numeros", nullable = false)
    private Boolean filtrerNumeros = true;

    @Column(name = "valider_avant_publication", nullable = false)
    private Boolean validerAvantPublication = false;

    // getters et setters

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getLangueDefaut() { return langueDefaut; }
    public void setLangueDefaut(String langueDefaut) { this.langueDefaut = langueDefaut; }

    public String getThemeDefaut() { return themeDefaut; }
    public void setThemeDefaut(String themeDefaut) { this.themeDefaut = themeDefaut; }

    public String getQualiteVideoDefaut() { return qualiteVideoDefaut; }
    public void setQualiteVideoDefaut(String qualiteVideoDefaut) { this.qualiteVideoDefaut = qualiteVideoDefaut; }

    public Boolean getInscriptionsOuvertes() { return inscriptionsOuvertes; }
    public void setInscriptionsOuvertes(Boolean inscriptionsOuvertes) { this.inscriptionsOuvertes = inscriptionsOuvertes; }

    public Integer getSeuilSignalements() { return seuilSignalements; }
    public void setSeuilSignalements(Integer seuilSignalements) { this.seuilSignalements = seuilSignalements; }

    public Boolean getBloquerLiensExternes() { return bloquerLiensExternes; }
    public void setBloquerLiensExternes(Boolean bloquerLiensExternes) { this.bloquerLiensExternes = bloquerLiensExternes; }

    public Boolean getFiltrerNumeros() { return filtrerNumeros; }
    public void setFiltrerNumeros(Boolean filtrerNumeros) { this.filtrerNumeros = filtrerNumeros; }

    public Boolean getValiderAvantPublication() { return validerAvantPublication; }
    public void setValiderAvantPublication(Boolean validerAvantPublication) { this.validerAvantPublication = validerAvantPublication; }
}