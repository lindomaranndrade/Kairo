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
import jakarta.transaction.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class UsuarioService {
    private final PasswordEncoder passwordEncoder;
    private final UsuarioRepository usuarioRepository;

    public UsuarioService(PasswordEncoder passwordEncoder, UsuarioRepository usuarioRepository){
        this.passwordEncoder =  passwordEncoder;
        this.usuarioRepository = usuarioRepository;
    }

    public UsuarioResponseDTO cadastrar(UsuarioCadastroDTO usuarioCadastroDTO) {
    Usuario usuario = new Usuario();
    usuario.setNome(usuarioCadastroDTO.getNome().trim());
    String email = usuarioCadastroDTO.getEmail().trim().toLowerCase(Locale.ROOT);
    usuario.setEmail(email);

    if(usuarioRepository.existsByEmail(usuario.getEmail())){
        throw new EmailJaCadastradoException("O e-mail informado já está cadastrado.");
    }

    usuario.atualizarSenhaHash(passwordEncoder.encode(usuarioCadastroDTO.getSenha()));
    usuario = usuarioRepository.save(usuario);

    UsuarioResponseDTO usuarioResponseDTO = converterParaResponseDTO(usuario);
    return usuarioResponseDTO;
    }

    public List<UsuarioResponseDTO> listar(){
        List<Usuario> usuarios = usuarioRepository.findAllByAtivoTrue();
        List<UsuarioResponseDTO> usuarioResponseDTOList = new ArrayList<>();
        for(Usuario usuario : usuarios){
            usuarioResponseDTOList.add(converterParaResponseDTO(usuario));
        }
        return usuarioResponseDTOList;
    }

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
        UsuarioResponseDTO usuarioResponseDTO =converterParaResponseDTO(usuario);

        return  usuarioResponseDTO;
    }

    private static UsuarioResponseDTO converterParaResponseDTO(Usuario usuario){
        UsuarioResponseDTO usuarioResponseDTO = new UsuarioResponseDTO();
        usuarioResponseDTO.setId(usuario.getId());
        usuarioResponseDTO.setNome(usuario.getNome());
        usuarioResponseDTO.setEmail(usuario.getEmail());
        usuarioResponseDTO.setAtivo(usuario.isAtivo());
        usuarioResponseDTO.setDataCriacao(usuario.getDataCriacao());
        usuarioResponseDTO.setDataAtualizacao(usuario.getDataAtualizacao());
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

    public UsuarioResponseDTO buscarId(UUID uuid){
        Usuario usuario = usuarioRepository.findById(uuid)
                .orElseThrow(() -> new UsuarioNaoEncontradoException("Id não localizado"));
        return converterParaResponseDTO(usuario);
    }

}
