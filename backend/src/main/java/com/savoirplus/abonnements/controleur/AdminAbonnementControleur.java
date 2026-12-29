package com.savoirplus.abonnements.controleur;

import com.savoirplus.abonnements.dto.AbonnementDto;
import com.savoirplus.abonnements.dto.ActivationRequete;
import com.savoirplus.abonnements.dto.FormuleDto;
import com.savoirplus.abonnements.dto.FormuleRequete;
import com.savoirplus.abonnements.dto.PaiementDto;
import com.savoirplus.abonnements.dto.StatistiquesAdminDto;
import com.savoirplus.abonnements.entite.StatutAbonnement;
import com.savoirplus.abonnements.service.AbonnementService;
import com.savoirplus.abonnements.service.AdminAbonnementService;
import com.savoirplus.abonnements.service.FormuleService;
import com.savoirplus.abonnements.service.PaiementService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Endpoints réservés à l'administrateur : /api/admin/abonnements/**.
 *
 * Note : @PreAuthorize("hasRole('ADMIN')") sera ignoré tant que le socle n'aura
 * pas activé @EnableMethodSecurity. À surveiller quand le module auth sera prêt.
 */
@RestController
@RequestMapping("/api/admin/abonnements")
@PreAuthorize("hasRole('ADMIN')")
public class AdminAbonnementControleur {

    private final AdminAbonnementService adminService;
    private final FormuleService formuleService;
    private final PaiementService paiementService;
    private final AbonnementService abonnementService;

    public AdminAbonnementControleur(AdminAbonnementService adminService,
                                     FormuleService formuleService,
                                     PaiementService paiementService,
                                     AbonnementService abonnementService) {
        this.adminService = adminService;
        this.formuleService = formuleService;
        this.paiementService = paiementService;
        this.abonnementService = abonnementService;
    }

    /** Liste paginée + filtres optionnels (statut, formule, utilisateur). */
    @GetMapping
    public Page<AbonnementDto> lister(
            @RequestParam(required = false) StatutAbonnement statut,
            @RequestParam(required = false) Long formuleId,
            @RequestParam(required = false) Long utilisateurId,
            @PageableDefault(size = 20, sort = "dateDebut") Pageable pageable) {
        return adminService.rechercher(statut, formuleId, utilisateurId, pageable);
    }

    /** KPI tableau de bord : nbAbonnements, nbPaiements, revenus, etc. */
    @GetMapping("/statistiques")
    public StatistiquesAdminDto statistiques() {
        return adminService.statistiques();
    }

    /** Toutes les formules (actives et inactives). */
    @GetMapping("/formules")
    public List<FormuleDto> formules() {
        return formuleService.listerToutes();
    }

    /** Créer une nouvelle formule. */
    @PostMapping("/formules")
    @ResponseStatus(HttpStatus.CREATED)
    public FormuleDto creerFormule(@Valid @RequestBody FormuleRequete requete) {
        return formuleService.creer(requete);
    }

    /** Modifier une formule existante. */
    @PutMapping("/formules/{id}")
    public FormuleDto modifierFormule(@PathVariable Long id,
                                      @Valid @RequestBody FormuleRequete requete) {
        return formuleService.modifier(id, requete);
    }

    /** Activer / désactiver une formule. */
    @PatchMapping("/formules/{id}/active")
    public FormuleDto basculerFormule(@PathVariable Long id,
                                      @Valid @RequestBody ActivationRequete requete) {
        return formuleService.basculerActive(id, requete.active());
    }

    /** Historique des paiements d'un abonnement. */
    @GetMapping("/paiements")
    public Page<PaiementDto> paiements(
            @RequestParam Long abonnementId,
            @PageableDefault(size = 20) Pageable pageable) {
        return paiementService.listerParAbonnement(abonnementId, pageable);
    }

    /** Déclenche manuellement l'expiration des abonnements échus. */
    @PostMapping("/expiration")
    public int expirer() {
        return abonnementService.expirerAbonnementsEchus();
    }
}