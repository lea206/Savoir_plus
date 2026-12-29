package com.savoirplus.abonnements.service;

import com.savoirplus.abonnements.depot.FormuleDepot;
import com.savoirplus.abonnements.dto.FormuleDto;
import com.savoirplus.abonnements.dto.FormuleRequete;
import com.savoirplus.abonnements.entite.Formule;
import com.savoirplus.socle.erreur.ErreurMetier;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class FormuleServiceTest {

    @Mock FormuleDepot formuleDepot;
    FormuleService service;

    @BeforeEach
    void init() {
        service = new FormuleService(formuleDepot);
    }

    @Test
    void creer_formule_ok() {
        when(formuleDepot.existsByNomIgnoreCase("Hebdo")).thenReturn(false);
        when(formuleDepot.save(any())).thenAnswer(i -> {
            Formule f = i.getArgument(0);
            f.setId(1L);
            return f;
        });

        FormuleDto dto = service.creer(
                new FormuleRequete("Hebdo", 1000, 1, new String[]{"Accès 7 jours"}, true));

        assertEquals(1L, dto.id());
        assertEquals("Hebdo", dto.nom());
        assertEquals(1000, dto.prix());
        assertEquals(1, dto.dureeMois());
    }

    @Test
    void creer_formule_nom_existe_leve_409() {
        when(formuleDepot.existsByNomIgnoreCase("Mensuel")).thenReturn(true);

        ErreurMetier ex = assertThrows(ErreurMetier.class, () ->
                service.creer(new FormuleRequete("Mensuel", 1500, 1, null, null)));

        assertEquals(HttpStatus.CONFLICT, ex.getStatut());
    }

    @Test
    void modifier_formule_introuvable_leve_404() {
        when(formuleDepot.findById(99L)).thenReturn(Optional.empty());

        ErreurMetier ex = assertThrows(ErreurMetier.class, () ->
                service.modifier(99L, new FormuleRequete("X", 100, 1, null, null)));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatut());
    }

    @Test
    void basculer_active_passe_a_false() {
        Formule f = new Formule();
        f.setId(1L);
        f.setNom("Mensuel");
        f.setPrix(1500);
        f.setDureeMois(1);
        f.setActive(true);
        f.setAvantages(new String[0]);

        when(formuleDepot.findById(1L)).thenReturn(Optional.of(f));
        when(formuleDepot.save(any())).thenAnswer(i -> i.getArgument(0));

        FormuleDto dto = service.basculerActive(1L, false);

        assertEquals(Boolean.FALSE, dto.active());
    }
}