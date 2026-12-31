package com.kairo.api.service;

import com.kairo.api.model.Role;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Field;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

public class RoleTest {
    private void definirId(Role role, UUID id) throws Exception {
        Field campoId = Role.class.getDeclaredField("id");
        campoId.setAccessible(true);
        campoId.set(role, id);
    }

    @Test
    void deveConsiderarDuasRolesComMesmoIdComoIguais() throws Exception {
        UUID id = UUID.randomUUID();

        Role role1 = new Role();
        Role role2 = new Role();

        definirId(role1, id);
        definirId(role2, id);

        assertEquals(role1, role2);
        assertEquals(role1.hashCode(), role2.hashCode());
    }

    @Test
    void naoDeveConsiderarRolesComIdsDiferentesComoIguais() throws Exception {
        Role role1 = new Role();
        Role role2 = new Role();

        definirId(role1, UUID.randomUUID());
        definirId(role2, UUID.randomUUID());

        assertNotEquals(role1, role2);
    }

    @Test
    void naoDeveConsiderarDuasRolesSemIdComoIguais() {
        Role role1 = new Role();
        Role role2 = new Role();

        assertNotEquals(role1, role2);
    }

    @Test
    void deveManterHashCodeEstavelQuandoIdForAtribuido() throws Exception {
        Role role = new Role();

        int hashAntes = role.hashCode();

        definirId(role, UUID.randomUUID());

        int hashDepois = role.hashCode();

        assertEquals(hashAntes, hashDepois);
    }

}
