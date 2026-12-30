package com.kairo.api.service;

import com.kairo.api.model.Usuario;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Field;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

public class UsuarioTest {
    private void definirId(Usuario usuario, UUID id) throws Exception {
        Field campoId = Usuario.class.getDeclaredField("id");
        campoId.setAccessible(true);
        campoId.set(usuario, id);
    }

    @Test
    void deveConsiderarDoisUsuariosComMesmoIdComoIguais() throws Exception {
        UUID id = UUID.randomUUID();

        Usuario usuario1 = new Usuario();
        Usuario usuario2 = new Usuario();

        definirId(usuario1, id);
        definirId(usuario2, id);

        assertEquals(usuario1, usuario2);
        assertEquals(usuario1.hashCode(), usuario2.hashCode());
    }

    @Test
    void naoDeveConsiderarUsuariosComIdsDiferentesComoIguais() throws Exception {
        Usuario usuario1 = new Usuario();
        Usuario usuario2 = new Usuario();

        definirId(usuario1, UUID.randomUUID());
        definirId(usuario2, UUID.randomUUID());

        assertNotEquals(usuario1, usuario2);
    }

    @Test
    void naoDeveConsiderarDoisUsuariosSemIdComoIguais() {
        Usuario usuario1 = new Usuario();
        Usuario usuario2 = new Usuario();

        assertNotEquals(usuario1, usuario2);
    }

    @Test
    void deveManterHashCodeEstavelQuandoIdForAtribuido() throws Exception {
        Usuario usuario = new Usuario();

        int hashAntes = usuario.hashCode();

        definirId(usuario, UUID.randomUUID());

        int hashDepois = usuario.hashCode();

        assertEquals(hashAntes, hashDepois);
    }
}
