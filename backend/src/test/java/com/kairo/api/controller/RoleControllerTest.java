package com.kairo.api.controller;


import com.kairo.api.dto.RoleAtualizacaoDTO;
import com.kairo.api.dto.RoleCadastroDTO;
import com.kairo.api.dto.RoleResponseDTO;
import com.kairo.api.exception.RoleNaoEncontradaException;
import com.kairo.api.service.RoleService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;


import java.util.List;
import java.util.UUID;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(RoleController.class)
public class RoleControllerTest {
    @Autowired
    private MockMvc mockMvc;



    @MockitoBean
    private RoleService roleService;

    // CADASTRO

    @Test
    void deveCadastrarRole() throws Exception {
        UUID id = UUID.randomUUID();

        RoleResponseDTO resposta = new RoleResponseDTO(
                id,
                "ADMIN",
                "Perfil administrativo",
                true
        );

        when(roleService.cadastrar(any(RoleCadastroDTO.class)))
                .thenReturn(resposta);

        mockMvc.perform(post("/roles")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "nome": "ADMIN",
                                "descricao": "Perfil administrativo"
                            }
                            """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(id.toString()))
                .andExpect(jsonPath("$.nome").value("ADMIN"))
                .andExpect(jsonPath("$.descricao").value("Perfil administrativo"))
                .andExpect(jsonPath("$.ativo").value(true));

        verify(roleService).cadastrar(any(RoleCadastroDTO.class));
    }

    // ATUALIZAÇÃO
    @Test
    void deveAtualizarRole() throws Exception {
        UUID id = UUID.randomUUID();

        RoleResponseDTO resposta = new RoleResponseDTO(
                id,
                "ADMINISTRADOR",
                "Perfil atualizado",
                true
        );

        when(roleService.atualizar(eq(id), any(RoleAtualizacaoDTO.class)))
                .thenReturn(resposta);

        mockMvc.perform(patch("/roles/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "nome": "ADMINISTRADOR",
                                "descricao": "Perfil atualizado"
                            }
                            """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id.toString()))
                .andExpect(jsonPath("$.nome").value("ADMINISTRADOR"))
                .andExpect(jsonPath("$.descricao").value("Perfil atualizado"))
                .andExpect(jsonPath("$.ativo").value(true));

        verify(roleService).atualizar(eq(id), any(RoleAtualizacaoDTO.class));
    }

    @Test
    void naoDeveAtualizarRoleInexistente() throws Exception {
        UUID id = UUID.randomUUID();

        when(roleService.atualizar(eq(id), any(RoleAtualizacaoDTO.class)))
                .thenThrow(new RoleNaoEncontradaException("Role não localizada."));

        mockMvc.perform(patch("/roles/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "nome": "ADMINISTRADOR"
                            }
                            """))
                .andExpect(status().isNotFound());

        verify(roleService).atualizar(eq(id), any(RoleAtualizacaoDTO.class));
    }
    // INATIVAÇÃO

    @Test
    void deveInativarRole() throws Exception {
        UUID id = UUID.randomUUID();

        RoleResponseDTO resposta = new RoleResponseDTO(
                id,
                "ADMIN",
                "Perfil administrativo",
                false
        );

        when(roleService.inativarRole(id)).thenReturn(resposta);

        mockMvc.perform(delete("/roles/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id.toString()))
                .andExpect(jsonPath("$.nome").value("ADMIN"))
                .andExpect(jsonPath("$.ativo").value(false));

        verify(roleService).inativarRole(id);
    }

    @Test
    void naoDeveInativarRoleInexistente() throws Exception {
        UUID id = UUID.randomUUID();

        when(roleService.inativarRole(id))
                .thenThrow(new RoleNaoEncontradaException("Role não localizada."));

        mockMvc.perform(delete("/roles/{id}", id))
                .andExpect(status().isNotFound());

        verify(roleService).inativarRole(id);
    }

    // LISTAGEM

    @Test
    void deveListarTodasAsRoles() throws Exception {
        UUID id1 = UUID.randomUUID();
        UUID id2 = UUID.randomUUID();

        List<RoleResponseDTO> roles = List.of(
                new RoleResponseDTO(id1, "ADMIN", "Administrador", true),
                new RoleResponseDTO(id2, "USER", "Usuário comum", true)
        );

        when(roleService.listar()).thenReturn(roles);

        mockMvc.perform(get("/roles"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].nome").value("ADMIN"))
                .andExpect(jsonPath("$[1].nome").value("USER"));

        verify(roleService).listar();
    }

    @Test
    void deveRetornarListaVaziaQuandoNaoExistiremRoles() throws Exception {
        when(roleService.listar()).thenReturn(List.of());

        mockMvc.perform(get("/roles"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        verify(roleService).listar();
    }
}
