package com.kairo.api.service;

import com.kairo.api.dto.UsuarioAtualizacaoDTO;
import com.kairo.api.dto.UsuarioCadastroDTO;
import com.kairo.api.dto.UsuarioResponseDTO;
import com.kairo.api.exception.EmailJaCadastradoException;
import com.kairo.api.exception.UsuarioJaAtivoException;
import com.kairo.api.exception.UsuarioJaInativoException;
import com.kairo.api.exception.UsuarioNaoEncontradoException;
import com.kairo.api.model.Usuario;
import com.kairo.api.repository.UsuarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class UsuarioServiceTest {
    @Mock
    private UsuarioRepository usuarioRepository;
    private UsuarioService usuarioService;

    @BeforeEach
    void setUP(){
        PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
        usuarioService = new UsuarioService(passwordEncoder, usuarioRepository);
    }


    @Test
    void deveCadastrarUsuarioComDadosValidos(){

        UsuarioCadastroDTO usuarioCadastroDTO = new UsuarioCadastroDTO();
        usuarioCadastroDTO.setNome("João");
        usuarioCadastroDTO.setEmail("teste@email.com");
        usuarioCadastroDTO.setSenha("123456");

        when(usuarioRepository.existsByEmail("teste@email.com"))
                .thenReturn(false);

        when(usuarioRepository.save(any(Usuario.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        UsuarioResponseDTO resposta = usuarioService.cadastrar(usuarioCadastroDTO);

        assertNotNull(resposta);
        assertEquals("João", resposta.getNome());
        assertEquals("teste@email.com", resposta.getEmail());
        assertTrue(resposta.isAtivo());

        // Verifica se a senha foi armazenada com hash
        ArgumentCaptor<Usuario> captor = ArgumentCaptor.forClass(Usuario.class);

        verify(usuarioRepository).save(captor.capture());

        Usuario usuarioSalvo = captor.getValue();

        assertNotEquals("123456", usuarioSalvo.getSenhaHash());

        assertTrue(
                new BCryptPasswordEncoder()
                        .matches("123456", usuarioSalvo.getSenhaHash())
        );
    }


    @Test
    void naoDeveCadastrarUsuarioComEmailJaExistente(){
        UsuarioCadastroDTO dto = new UsuarioCadastroDTO();
        dto.setNome("Maria");
        dto.setEmail("teste@email.com");
        dto.setSenha("123456");

        when(usuarioRepository.existsByEmail("teste@email.com")).thenReturn(true);
        assertThrows(EmailJaCadastradoException.class,() -> usuarioService.cadastrar(dto));
        verify(usuarioRepository, never()).save(any(Usuario.class));
    }

    @Test
    void deveInativarUsuario(){
        UUID id = UUID.randomUUID();
        Usuario usuario = new Usuario();
        usuario.setAtivo(true);
        when(usuarioRepository.findById(id)).thenReturn(Optional.of(usuario));
        usuarioService.excluir(id);
        assertFalse(usuario.isAtivo());
    }

    @Test
    void naoDeveInativarUsuarioJaInativo(){
        UUID id = UUID.randomUUID();
        Usuario usuario = new Usuario();
        usuario.setAtivo(false);

        when(usuarioRepository.findById(id)).thenReturn(Optional.of(usuario));
        assertThrows(UsuarioJaInativoException.class,()-> usuarioService.excluir(id));
        assertFalse(usuario.isAtivo());
    }

    @Test
    void naoDeveInativarUsuarioInexistente(){
        UUID id = UUID.randomUUID();
        when(usuarioRepository.findById(id)).thenReturn(Optional.empty());
        assertThrows(UsuarioNaoEncontradoException.class,()-> usuarioService.excluir(id));
    }

    @Test
    void deveReativarUsuarioInativo(){
        UUID id = UUID.randomUUID();
        Usuario usuario = new Usuario();
        usuario.setAtivo(false);

        when(usuarioRepository.findById(id)).thenReturn(Optional.of(usuario));
        usuarioService.reativar(id);
        assertTrue(usuario.isAtivo());
    }

    @Test
    void naoDeveReativarUsuarioJaAtivo(){
        UUID id = UUID.randomUUID();
        Usuario usuario = new Usuario();
        usuario.setAtivo(true);
        when(usuarioRepository.findById(id)).thenReturn(Optional.of(usuario));
        assertThrows(UsuarioJaAtivoException.class,()-> usuarioService.reativar(id));
    }

    @Test
    void naoDeveReativarUsuarioInexistente(){
        UUID id = UUID.randomUUID();
        when(usuarioRepository.findById(id)).thenReturn(Optional.empty());
        assertThrows(UsuarioNaoEncontradoException.class,()-> usuarioService.reativar(id));
    }

    @Test
    void deveAtualizarUsuarioComDadosValidos(){
        UUID id = UUID.randomUUID();
        Usuario usuario = new Usuario();
        usuario.setNome("João");
        usuario.setEmail("joao@email.com");
        usuario.setAtivo(true);

        UsuarioAtualizacaoDTO usuarioAtualizacaoDTO = new UsuarioAtualizacaoDTO();
        usuarioAtualizacaoDTO.setNome("João Silva");
        usuarioAtualizacaoDTO.setEmail("joaosilva@email.com");

        when(usuarioRepository.findById(id)).thenReturn(Optional.of(usuario));
        when(usuarioRepository.existsByEmailAndIdNot("joaosilva@email.com",id)).thenReturn(false);
        UsuarioResponseDTO usuarioResponseDTO = usuarioService.atualizar(id,usuarioAtualizacaoDTO);
        assertEquals("João Silva", usuarioResponseDTO.getNome());
        assertEquals("joaosilva@email.com",usuarioResponseDTO.getEmail());

    }

    @Test
    void naoDeveAtualizarUsuarioComEmailJaCadastrado(){
        UUID id = UUID.randomUUID();
        Usuario usuario = new Usuario();
        usuario.setNome("João");
        usuario.setEmail("joao@email.com");

        UsuarioAtualizacaoDTO usuarioAtualizacaoDTO = new UsuarioAtualizacaoDTO();
        usuarioAtualizacaoDTO.setNome("João da Silva");
        usuarioAtualizacaoDTO.setEmail("joaosilva@email.com");

        when(usuarioRepository.findById(id)).thenReturn(Optional.of(usuario));
        when(usuarioRepository.existsByEmailAndIdNot("joaosilva@email.com",id)).thenReturn(true);
        assertThrows(EmailJaCadastradoException.class,()-> usuarioService.atualizar(id, usuarioAtualizacaoDTO));
        assertEquals("João", usuario.getNome());
        assertEquals("joao@email.com", usuario.getEmail());
    }

    @Test
    void naoDeveAtualizarUsuarioInexistente(){
        UUID id = UUID.randomUUID();
        UsuarioAtualizacaoDTO usuarioAtualizacaoDTO = new UsuarioAtualizacaoDTO();
        when(usuarioRepository.findById(id)).thenReturn(Optional.empty());
        assertThrows(UsuarioNaoEncontradoException.class,()->usuarioService.atualizar(id,usuarioAtualizacaoDTO));
    }

    @Test
    void deveListarUsuariosAtivos(){
        Usuario usuario1 = new Usuario();
        usuario1.setNome("João");
        usuario1.setEmail("joao@email.com");
        usuario1.setAtivo(true);

        Usuario usuario2 = new Usuario();
        usuario2.setNome("Maria");
        usuario2.setEmail("maria@email.com");
        usuario2.setAtivo(true);

        List<Usuario> usuarios = new ArrayList<>();
        usuarios.add(usuario1);
        usuarios.add(usuario2);

        when(usuarioRepository.findAllByAtivoTrue()).thenReturn(usuarios);
        List<UsuarioResponseDTO> usuarioResponseDTOList = new ArrayList<>();
        usuarioResponseDTOList = usuarioService.listar();
        assertEquals(2,usuarioResponseDTOList.size());
        assertEquals("João", usuarioResponseDTOList.get(0).getNome());
        assertEquals("Maria", usuarioResponseDTOList.get(1).getNome());

    }

    @Test
    void deveListarUsuariosInativos(){
        Usuario usuario1 = new Usuario();
        usuario1.setNome("João");
        usuario1.setEmail("joao@email.com");
        usuario1.setAtivo(false);

        Usuario usuario2 = new Usuario();
        usuario2.setNome("Maria");
        usuario2.setEmail("maria@email.com");
        usuario2.setAtivo(false);

        List<Usuario> usuarios = new ArrayList<>();
        usuarios.add(usuario1);
        usuarios.add(usuario2);

        when(usuarioRepository.findAllByAtivoIsFalse()).thenReturn(usuarios);

        List<UsuarioResponseDTO> usuarioResponseDTOList = usuarioService.listarInativos();

        assertEquals(2,usuarioResponseDTOList.size());
        assertEquals("João", usuarioResponseDTOList.get(0).getNome());
        assertEquals("Maria", usuarioResponseDTOList.get(1).getNome());
    }

    @Test
    public void deveBuscarUsuarioPorId(){
        UUID uuid = UUID.randomUUID();
        Usuario usuario = new Usuario();
        usuario.setNome("Joao da Silva");
        usuario.setEmail("joao@email.com");

        when(usuarioRepository.findById(uuid)).thenReturn(Optional.of(usuario));

        UsuarioResponseDTO usuarioResponseDTO = usuarioService.buscarId(uuid);
        assertEquals("Joao da Silva",usuarioResponseDTO.getNome());
        assertEquals("joao@email.com",usuarioResponseDTO.getEmail());

    }

    @Test
    public void naoDeveBuscarUsuarioPorIdInexistente(){
        UUID uuid = UUID.randomUUID();
        assertThrows(UsuarioNaoEncontradoException.class,()->usuarioService.buscarId(uuid));
    }

}
