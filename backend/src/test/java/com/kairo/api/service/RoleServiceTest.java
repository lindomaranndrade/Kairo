package com.kairo.api.service;

import com.kairo.api.dto.RoleAtualizacaoDTO;
import com.kairo.api.dto.RoleCadastroDTO;
import com.kairo.api.dto.RoleResponseDTO;
import com.kairo.api.exception.DadosInvalidosException;
import com.kairo.api.exception.RoleJaCadastradaException;
import com.kairo.api.exception.RoleNaoEncontradaException;
import com.kairo.api.model.Role;
import com.kairo.api.repository.RoleRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class RoleServiceTest {
    @Mock
    private RoleRepository roleRepository;
    private RoleService roleService;

    @BeforeEach
    void setup(){
        roleService = new RoleService(roleRepository);
    }

    @Test
    public void deveCadastrarRole(){
        RoleCadastroDTO roleCadastroDTO = new RoleCadastroDTO("ADMIN","Perfil de teste.");
        when(roleRepository.existsByNome("ADMIN")).thenReturn(false);
        when(roleRepository.save(any(Role.class)))
                .thenAnswer(invocacao -> invocacao.getArgument(0));

        RoleResponseDTO roleResponseDTO = roleService.cadastrar(roleCadastroDTO);
        assertEquals("ADMIN",roleResponseDTO.nome());
        assertEquals("Perfil de teste.", roleResponseDTO.descricao());
    }

    @Test
    public void naoDeveCadastrarRoleComNomeInvalido() {

        RoleCadastroDTO roleCadastroDTO =
                new RoleCadastroDTO("admin*", "");

        assertThrows(
                DadosInvalidosException.class,
                () -> roleService.cadastrar(roleCadastroDTO)
        );

        verify(roleRepository, never()).save(any(Role.class));
    }

    @Test
    public void naoDeveCadastrarRoleJaExistente(){
        RoleCadastroDTO roleCadastroDTO = new RoleCadastroDTO("ADMIN","Teste");
        when(roleRepository.existsByNome(roleCadastroDTO.nome())).thenReturn(true);
        assertThrows(
                RoleJaCadastradaException.class,
                ()->roleService.cadastrar(roleCadastroDTO)
        );
        verify(roleRepository,never()).save(any(Role.class));
    }

    @Test
    public void deveNormalizarNomeDaRoleAoCadastrar(){
        RoleCadastroDTO roleCadastroDTO = new RoleCadastroDTO(" ADMIN ","Teste");
        when(roleRepository.existsByNome("ADMIN")).thenReturn(false);
        when(roleRepository.save(any(Role.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        RoleResponseDTO roleResponseDTO = roleService.cadastrar(roleCadastroDTO);
        assertEquals("ADMIN",roleResponseDTO.nome());
    }

    @Test
    public void naoDeveCadastrarRoleComNomeVazio(){
        RoleCadastroDTO roleCadastroDTO = new RoleCadastroDTO("","teste");
        assertThrows(
                DadosInvalidosException.class,
                ()->roleService.cadastrar(roleCadastroDTO)
        );
        verify(roleRepository,never()).save(any(Role.class));
    }

    @Test
    public void naoDeveCadastrarRoleComNomeApenasEspacos(){
        RoleCadastroDTO roleCadastroDTO = new RoleCadastroDTO("      ","teste");
        assertThrows(
                DadosInvalidosException.class,
                ()->roleService.cadastrar(roleCadastroDTO)
        );
        verify(roleRepository,never()).save(any(Role.class));
    }

    @Test
    public void deveCadastrarRoleComDescricaoNula(){
        RoleCadastroDTO roleCadastroDTO = new RoleCadastroDTO("admin",null);

        when(roleRepository.existsByNome("ADMIN")).thenReturn(false);
        when(roleRepository.save(any(Role.class)))
                .thenAnswer(invocacao -> invocacao.getArgument(0));

        RoleResponseDTO roleResponseDTO = roleService.cadastrar(roleCadastroDTO);
        assertEquals("ADMIN", roleResponseDTO.nome());
        assertNull(roleResponseDTO.descricao());
    }

    @Test
    public void deveRemoverEspacosDaDescricaoAoCadastrar(){
        RoleCadastroDTO roleCadastroDTO = new RoleCadastroDTO("admin", "  Teste.   ");
        when(roleRepository.existsByNome("ADMIN")).thenReturn(false);
        when(roleRepository.save(any(Role.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        RoleResponseDTO roleResponseDTO = roleService.cadastrar(roleCadastroDTO);
        assertEquals("ADMIN",roleResponseDTO.nome());
        assertEquals("Teste.",roleResponseDTO.descricao());
    }
// TESTES DE ATUALIZAÇÃO
    @Test
    public void deveAtualizarRoleComDadosValidos(){
        UUID uuid = UUID.randomUUID();
        Role role = new Role();
        role.setNome("ADMIN");
        role.setDescricao("Usuário MASTER");

        RoleAtualizacaoDTO roleAtualizacaoDTO = new RoleAtualizacaoDTO();
        roleAtualizacaoDTO.setNome("ADMINISTRADOR");
        roleAtualizacaoDTO.setDescricao("Usuario Administrador para teste.");

        when(roleRepository.findById(uuid)).thenReturn(Optional.of(role));
        when(roleRepository.existsByNomeAndIdNot("ADMINISTRADOR",uuid)).thenReturn(false);
        roleService.atualizar(uuid,roleAtualizacaoDTO);

        assertEquals("ADMINISTRADOR", role.getNome());
        assertEquals("Usuario Administrador para teste.",role.getDescricao());

    }

    @Test
    public void naoDeveAtualizarRoleInexistente(){
        UUID uuid = UUID.randomUUID();
        RoleAtualizacaoDTO roleAtualizacaoDTO = new RoleAtualizacaoDTO();
        roleAtualizacaoDTO.setNome("ADMINISTRADOR");
        roleAtualizacaoDTO.setDescricao("Usuario Administrador para teste.");

        when(roleRepository.findById(uuid)).thenReturn(Optional.empty());

        assertThrows(
                RoleNaoEncontradaException.class,
                ()-> roleService.atualizar(uuid,roleAtualizacaoDTO)
                );

        verify(roleRepository,never()).save(any(Role.class));
    }

    @Test
    public void naoDeveAtualizarRoleComNomeInvalido(){
        UUID uuid = UUID.randomUUID();
        Role role = new Role();
        role.setNome("ADMIN");
        role.setDescricao("Usuário MASTER");

        RoleAtualizacaoDTO roleAtualizacaoDTO = new RoleAtualizacaoDTO();
        roleAtualizacaoDTO.setNome("ADMIN*/#");
        roleAtualizacaoDTO.setDescricao("Usuario Administrador para teste.");

        when(roleRepository.findById(uuid)).thenReturn(Optional.of(role));
        assertThrows(
                DadosInvalidosException.class,
                ()-> roleService.atualizar(uuid,roleAtualizacaoDTO)
        );

    }

    @Test
    public void naoDeveAtualizarRoleComNomeJaCadastrado(){
        UUID uuid = UUID.randomUUID();
        Role role = new Role();
        role.setNome("ADMIN");
        role.setDescricao("Usuário MASTER");

        RoleAtualizacaoDTO roleAtualizacaoDTO = new RoleAtualizacaoDTO();
        roleAtualizacaoDTO.setNome("ADMINISTRADOR");
        roleAtualizacaoDTO.setDescricao("Usuario Administrador para teste.");

        when(roleRepository.findById(uuid)).thenReturn(Optional.of(role));
        when(roleRepository.existsByNomeAndIdNot("ADMINISTRADOR",uuid)).thenReturn(true);
        assertThrows(
                RoleJaCadastradaException.class,
                ()-> roleService.atualizar(uuid,roleAtualizacaoDTO)
        );
        assertEquals("ADMIN", role.getNome());
        assertEquals("Usuário MASTER", role.getDescricao());
    }

    @Test
    public void deveNormalizarNomeDaRoleAoAtualizar(){
        UUID uuid = UUID.randomUUID();
        Role role = new Role();
        role.setNome("ADMIN");
        role.setDescricao("Usuário MASTER");

        RoleAtualizacaoDTO roleAtualizacaoDTO = new RoleAtualizacaoDTO();
        roleAtualizacaoDTO.setNome(" administrador ");
        roleAtualizacaoDTO.setDescricao("Usuario Administrador para teste.");

        when(roleRepository.findById(uuid)).thenReturn(Optional.of(role));
        when(roleRepository.existsByNomeAndIdNot("ADMINISTRADOR",uuid)).thenReturn(false);
        roleService.atualizar(uuid,roleAtualizacaoDTO);

        assertEquals("ADMINISTRADOR", role.getNome());
        assertEquals("Usuario Administrador para teste.",role.getDescricao());
    }

    @Test
    public void deveAtualizarSomenteDescricaoDaRole(){
        UUID uuid = UUID.randomUUID();
        Role role = new Role();
        role.setNome("ADMIN");
        role.setDescricao("Usuário MASTER");

        RoleAtualizacaoDTO roleAtualizacaoDTO = new RoleAtualizacaoDTO();
        roleAtualizacaoDTO.setDescricao("Usuario Administrador para teste.");

        when(roleRepository.findById(uuid)).thenReturn(Optional.of(role));
        RoleResponseDTO roleResponseDTO = roleService.atualizar(uuid,roleAtualizacaoDTO);

        assertEquals("ADMIN", role.getNome());
        assertEquals("Usuario Administrador para teste.",role.getDescricao());

        assertEquals("ADMIN",roleResponseDTO.nome());
        assertEquals("Usuario Administrador para teste.", roleResponseDTO.descricao());
    }

    @Test
    public void deveAtualizarSomenteNomeDaRole(){
        UUID uuid = UUID.randomUUID();
        Role role = new Role();
        role.setNome("ADMIN");
        role.setDescricao("Usuário MASTER");

        RoleAtualizacaoDTO roleAtualizacaoDTO = new RoleAtualizacaoDTO();
        roleAtualizacaoDTO.setNome("ADMINISTRADOR");

        when(roleRepository.findById(uuid)).thenReturn(Optional.of(role));
        RoleResponseDTO roleResponseDTO = roleService.atualizar(uuid,roleAtualizacaoDTO);

        assertEquals("ADMINISTRADOR", role.getNome());
        assertEquals("Usuário MASTER",role.getDescricao());

        assertEquals("ADMINISTRADOR",roleResponseDTO.nome());
        assertEquals("Usuário MASTER", roleResponseDTO.descricao());
    }

    @Test
    public void devePermitirManterNomeDaPropriaRole(){
        UUID uuid = UUID.randomUUID();
        Role role = new Role();
        role.setNome("ADMIN");
        role.setDescricao("Usuário MASTER");

        RoleAtualizacaoDTO roleAtualizacaoDTO = new RoleAtualizacaoDTO();
        roleAtualizacaoDTO.setNome("ADMIN");
        roleAtualizacaoDTO.setDescricao("Usuario Administrador para teste.");

        when(roleRepository.findById(uuid)).thenReturn(Optional.of(role));
        when(roleRepository.existsByNomeAndIdNot("ADMIN",uuid)).thenReturn(false);
        roleService.atualizar(uuid,roleAtualizacaoDTO);

        assertEquals("ADMIN", role.getNome());
        assertEquals("Usuario Administrador para teste.",role.getDescricao());
        verify(roleRepository).existsByNomeAndIdNot("ADMIN", uuid);
    }

    @Test
    public void deveRemoverEspacosDaDescricaoAoAtualizar(){
        UUID uuid = UUID.randomUUID();
        Role role = new Role();
        role.setNome("ADMIN");
        role.setDescricao("Usuário MASTER");

        RoleAtualizacaoDTO roleAtualizacaoDTO = new RoleAtualizacaoDTO();
        roleAtualizacaoDTO.setDescricao(" Usuario Administrador para teste. ");

        when(roleRepository.findById(uuid)).thenReturn(Optional.of(role));
        RoleResponseDTO roleResponseDTO = roleService.atualizar(uuid,roleAtualizacaoDTO);

        assertEquals("ADMIN", role.getNome());
        assertEquals("Usuario Administrador para teste.",role.getDescricao());

        assertEquals("ADMIN",roleResponseDTO.nome());
        assertEquals("Usuario Administrador para teste.", roleResponseDTO.descricao());
    }

    //TESTES METODO LISTAR

    @Test
    public void deveListarTodasAsRoles() {
        Role role1 = new Role();
        role1.setNome("ADMIN");
        role1.setDescricao("Usuário administrador");

        Role role2 = new Role();
        role2.setNome("USER");
        role2.setDescricao("Usuário comum");

        when(roleRepository.findAll()).thenReturn(List.of(role1, role2));

        List<RoleResponseDTO> resposta = roleService.listar();

        assertEquals(2, resposta.size());
        assertEquals("ADMIN", resposta.get(0).nome());
        assertEquals("USER", resposta.get(1).nome());

        verify(roleRepository).findAll();
    }

    @Test
    public void deveRetornarListaVaziaQuandoNaoExistiremRoles() {
        when(roleRepository.findAll()).thenReturn(List.of());

        List<RoleResponseDTO> resposta = roleService.listar();

        assertTrue(resposta.isEmpty());

        verify(roleRepository).findAll();
    }

    @Test
    void deveInativarRoleAtiva() throws Exception{
        UUID id = UUID.randomUUID();
        Role role = new Role();
        role.setNome("Teste");
        role.setDescricao("Role teste");

        when(roleRepository.findById(id)).thenReturn(Optional.of(role));
        RoleResponseDTO roleResponseDTO = roleService.inativarRole(id);

        assertFalse(role.getAtivo());

        assertEquals("Teste", roleResponseDTO.nome());
        assertFalse(roleResponseDTO.ativo());

        verify(roleRepository).findById(id);
    }

    @Test
    void naoDeveInativarRoleInexistente() throws Exception{
        UUID id = UUID.randomUUID();
        when(roleRepository.findById(id)).thenReturn(Optional.empty());

        assertThrows(
                RoleNaoEncontradaException.class,
                ()-> roleService.inativarRole(id)
        );

        verify(roleRepository).findById(id);
        verify(roleRepository, never()).save(any(Role.class));
    }

    @Test
    void devePermitirInativarRoleJaInativa() throws Exception{
        UUID id = UUID.randomUUID();
        Role role = new Role();
        role.setNome("Teste");
        role.setDescricao("Role teste");
        role.setAtivo(false);

        when(roleRepository.findById(id)).thenReturn(Optional.of(role));
        RoleResponseDTO roleResponseDTO = roleService.inativarRole(id);

        assertFalse(role.getAtivo());

        assertEquals("Teste", roleResponseDTO.nome());
        assertFalse(roleResponseDTO.ativo());

        verify(roleRepository).findById(id);
    }

}
