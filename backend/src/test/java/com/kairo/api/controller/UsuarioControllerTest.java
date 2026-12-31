package com.kairo.api.controller;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class UsuarioControllerTest {

    @Autowired
    private MockMvc mockMvc;

    private static UUID usuarioId;
    private static String usuarioEmail;

    // ======================================
    // TESTES DE INTEGRAÇÃO
    // ======================================

    @Test
    @Order(1)
    void deveCadastrarUsuario() throws Exception {
        usuarioEmail = "teste-" + UUID.randomUUID() + "@email.com";

        MvcResult resultado = mockMvc.perform(post("/usuarios")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                    {
                        "nome": "Teste",
                        "email": "%s",
                        "senha": "12345678"
                    }
                    """.formatted(usuarioEmail)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.roles", hasItem("USER")))
                .andReturn();

        String resposta = resultado.getResponse().getContentAsString();

        usuarioId = UUID.fromString(
                JsonPath.read(resposta, "$.id")
        );
    }

    @Test
    @Order(2)
    void deveBuscarPorId() throws  Exception{

        mockMvc.perform(get("/usuarios/{id}",usuarioId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Teste"))
                .andExpect(jsonPath("$.email").value(usuarioEmail));
    }

    @Test
    @Order(3)
    void deveInativarUsuarioAtivo() throws Exception {

        mockMvc.perform(delete("/usuarios/{id}", usuarioId))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/usuarios/{id}", usuarioId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ativo").value(false));
    }

    @Test
    @Order(4)
    void naoDeveBuscarUsuarioInexistente() throws Exception{
        UUID id = UUID.randomUUID();
        mockMvc.perform(get("/usuarios/{id}", id))
                .andExpect(status().isNotFound());
    }

    @Test
    @Order(5)
    void deveListarUsuariosAtivos() throws Exception {

        mockMvc.perform(get("/usuarios"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == '%s')]".formatted(usuarioId))
                        .isEmpty());
    }

    @Test
    @Order(6)
    void deveListarUsuariosInativos() throws Exception {

        mockMvc.perform(get("/usuarios/inativos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == '%s')]".formatted(usuarioId))
                        .isNotEmpty());
    }

    @Test
    @Order(7)
    void deveAtualizarUsuario() throws Exception {
        usuarioEmail = "atualizado-" + UUID.randomUUID() + "@email.com";

        mockMvc.perform(put("/usuarios/{id}", usuarioId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                        {
                            "nome": "Teste Atualizado",
                            "email": "%s"
                        }
                        """.formatted(usuarioEmail)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Teste Atualizado"))
                .andExpect(jsonPath("$.email").value(usuarioEmail));
    }

    @Test
    @Order(8)
    void deveReativarUsuarioInativo() throws Exception {

        mockMvc.perform(patch("/usuarios/{id}/reativar", usuarioId))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/usuarios/{id}", usuarioId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ativo").value(true));
    }

    // ======================================
    // TESTES DE ERRO
    // ======================================
    @Test
    void naoDeveCadastrarUsuarioComEmailInvalido() throws Exception {
        mockMvc.perform(post("/usuarios")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                {
                    "nome": "João",
                    "email": "joaoemail/com",
                    "senha": "12345678"
                }
                """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void naoDeveCadastrarUsuarioComEmailDuplicado() throws Exception{
        String email = "teste-" + UUID.randomUUID() + "@email.com";
        mockMvc.perform(post("/usuarios")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                {
                    "nome": "João",
                    "email": "%s",
                    "senha": "12345678"
                }
                """.formatted(email)))
                .andExpect(status().isCreated());

        // Tentativa de cadastro duplicado
        mockMvc.perform(post("/usuarios")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                {
                    "nome": "Outro João",
                    "email": "%s",
                    "senha": "12345678"
                }
                """.formatted(email)))
                .andExpect(status().isConflict());

    }

    @Test
    void naoDeveAtualizarUsuarioInexistente() throws Exception {
        UUID usuarioId = UUID.randomUUID();

        mockMvc.perform(put("/usuarios/{id}", usuarioId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                {
                    "nome": "Outro João",
                    "email": "outro@email.com"
                }
                """))
                .andExpect(status().isNotFound());
    }

    @Test
    void naoDeveInativarUsuarioJaInativo() throws Exception {
        String email = "teste-" + UUID.randomUUID() + "@email.com";

        // Cadastra o usuário
        MvcResult resultado = mockMvc.perform(post("/usuarios")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                        {
                            "nome": "João",
                            "email": "%s",
                            "senha": "12345678"
                        }
                        """.formatted(email)))
                .andExpect(status().isCreated())
                .andReturn();

        // Captura o ID retornado pela API
        String resposta = resultado.getResponse().getContentAsString();

        UUID usuarioId = UUID.fromString(
                JsonPath.read(resposta, "$.id")
        );

        // Primeira tentativa: deve inativar com sucesso
        mockMvc.perform(delete("/usuarios/{id}", usuarioId))
                .andExpect(status().isNoContent());

        // Segunda tentativa: usuário já está inativo
        mockMvc.perform(delete("/usuarios/{id}", usuarioId))
                .andExpect(status().isConflict());
    }

}
