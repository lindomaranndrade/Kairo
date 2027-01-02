package com.kairo.api.service;

import com.kairo.api.dto.RoleResponseDTO;
import com.kairo.api.dto.UsuarioAtualizacaoDTO;
import com.kairo.api.dto.UsuarioCadastroDTO;
import com.kairo.api.dto.UsuarioResponseDTO;
import com.kairo.api.exception.*;
import com.kairo.api.model.Role;
import com.kairo.api.model.Usuario;
import com.kairo.api.repository.RoleRepository;
import com.kairo.api.repository.UsuarioRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class UsuarioService {
    private final PasswordEncoder passwordEncoder;
    private final UsuarioRepository usuarioRepository;
    private final RoleRepository roleRepository;

    public UsuarioService(PasswordEncoder passwordEncoder, UsuarioRepository usuarioRepository, RoleRepository roleRepository){
        this.passwordEncoder =  passwordEncoder;
        this.usuarioRepository = usuarioRepository;
        this.roleRepository = roleRepository;
    }

    @Transactional
    public UsuarioResponseDTO cadastrar(UsuarioCadastroDTO usuarioCadastroDTO) {
    Usuario usuario = new Usuario();
    usuario.setNome(usuarioCadastroDTO.getNome().trim());
    String email = usuarioCadastroDTO.getEmail().trim().toLowerCase(Locale.ROOT);
    usuario.setEmail(email);

    if(usuarioRepository.existsByEmail(usuario.getEmail())){
           throw new EmailJaCadastradoException("O e-mail informado já está cadastrado.");
    }

    Role role = roleRepository.findByNome("USER")
               .orElseThrow(() -> new RoleNaoEncontradaException("Role USER não encontrada."));

    usuario.adicionarRole(role);

    usuario.atualizarSenhaHash(passwordEncoder.encode(usuarioCadastroDTO.getSenha()));
    usuario = usuarioRepository.save(usuario);

    return converterParaResponseDTO(usuario);
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponseDTO> listarAtivos(){
        List<Usuario> usuarios = usuarioRepository.findAllByAtivoTrue();
        List<UsuarioResponseDTO> usuarioResponseDTOList = new ArrayList<>();
        for(Usuario usuario : usuarios){
            usuarioResponseDTOList.add(converterParaResponseDTO(usuario));
        }
        return usuarioResponseDTOList;
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponseDTO> listarInativos(){
        List<Usuario> usuarios = usuarioRepository.findAllByAtivoIsFalse();
        List<UsuarioResponseDTO> usuarioResponseDTOList = new ArrayList<>();
        for(Usuario usuario : usuarios){
            usuarioResponseDTOList.add(converterParaResponseDTO(usuario));
        }
        return usuarioResponseDTOList;
    }


    @Transactional
    public UsuarioResponseDTO atualizar(UUID uuid, UsuarioAtualizacaoDTO usuarioAtualizacaoDTO){

        Usuario usuario = usuarioRepository.findById(uuid)
                .orElseThrow(() -> new UsuarioNaoEncontradoException("Id não localizado"));


        if(usuarioRepository.existsByEmailAndIdNot(usuarioAtualizacaoDTO.getEmail().trim().toLowerCase(Locale.ROOT),
                uuid)){
            throw new EmailJaCadastradoException("Email ja cadastrado");
        }

        usuario.setNome(usuarioAtualizacaoDTO.getNome().trim());
        usuario.setEmail(usuarioAtualizacaoDTO.getEmail().trim().toLowerCase(Locale.ROOT));
        usuarioRepository.flush();

        return converterParaResponseDTO(usuario);
    }

    private static UsuarioResponseDTO converterParaResponseDTO(Usuario usuario){
        UsuarioResponseDTO usuarioResponseDTO = new UsuarioResponseDTO();
        usuarioResponseDTO.setId(usuario.getId());
        usuarioResponseDTO.setNome(usuario.getNome());
        usuarioResponseDTO.setEmail(usuario.getEmail());
        usuarioResponseDTO.setAtivo(usuario.isAtivo());
        usuarioResponseDTO.setDataCriacao(usuario.getDataCriacao());
        usuarioResponseDTO.setDataAtualizacao(usuario.getDataAtualizacao());
        usuarioResponseDTO.setRoles(
                usuario.getRoles()
                        .stream()
                        .map(Role::getNome)
                        .collect(Collectors.toSet())
        );

        return usuarioResponseDTO;
    }

    @Transactional
    public void excluir(UUID uuid){
        Usuario usuario = usuarioRepository.findById(uuid)
                .orElseThrow(() -> new UsuarioNaoEncontradoException("Id não localizado"));
        if(!usuario.isAtivo()){
            throw new UsuarioJaInativoException("O usuário já esta inativo");
        }
        usuario.setAtivo(false);
    }

    @Transactional
    public void reativar(UUID uuid){
        Usuario usuario = usuarioRepository.findById(uuid)
                .orElseThrow(() -> new UsuarioNaoEncontradoException("Id não localizado"));
        if(usuario.isAtivo()){
            throw new UsuarioJaAtivoException("O usuário já esta ativado");
        }
        usuario.setAtivo(true);
    }

    @Transactional(readOnly = true)
    public UsuarioResponseDTO buscarId(UUID uuid){
        Usuario usuario = usuarioRepository.findById(uuid)
                .orElseThrow(() -> new UsuarioNaoEncontradoException("Id não localizado"));
        return converterParaResponseDTO(usuario);
    }

    @Transactional
    public void atribuirRole(UUID usuarioId, UUID roleId){
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new UsuarioNaoEncontradoException("Id não localizado"));
        Role role = roleRepository.findById(roleId)
                .orElseThrow(()-> new RoleNaoEncontradaException("Id não localizado."));

        usuario.adicionarRole(role);
    }

    @Transactional
    public void removerRole(UUID usuarioId, UUID roleId){
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(()-> new UsuarioNaoEncontradoException("Id não localizado"));
        Role role = roleRepository.findById(roleId)
                .orElseThrow(()-> new RoleNaoEncontradaException("Id não localizado"));

        usuario.removerRole(role);
    }


    @Transactional(readOnly = true)
    public Set<RoleResponseDTO> listarRoles(UUID usuarioId){
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(()-> new UsuarioNaoEncontradoException("Id não localizado"));
        return usuario.getRoles()
                .stream()
                .map(role -> new RoleResponseDTO(
                        role.getId(),
                        role.getNome(),
                        role.getDescricao(),
                        role.getAtivo()
                ))
                .collect(Collectors.toSet());
    }

}
