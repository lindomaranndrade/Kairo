package com.kairo.api.service;

import com.kairo.api.dto.RoleAtualizacaoDTO;
import com.kairo.api.dto.RoleCadastroDTO;
import com.kairo.api.dto.RoleResponseDTO;
import com.kairo.api.exception.DadosInvalidosException;
import com.kairo.api.exception.RoleJaCadastradaException;
import com.kairo.api.exception.RoleNaoEncontradaException;
import com.kairo.api.model.Role;
import com.kairo.api.repository.RoleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class RoleService {
    private final RoleRepository roleRepository;

    public RoleService(RoleRepository roleRepository){
        this.roleRepository = roleRepository;
    }

    @Transactional
    public RoleResponseDTO cadastrar(RoleCadastroDTO dados){
        String nome = dados.nome().trim().toUpperCase(Locale.ROOT);

        if (!nome.matches("[A-Z0-9_]+")) {
            throw new DadosInvalidosException(
                    "O nome da role contém caracteres inválidos."
            );
        }

        String descricao = dados.descricao() != null
                ? dados.descricao().trim()
                : null;

        if(roleRepository.existsByNome(nome)){
            throw new RoleJaCadastradaException("Role já cadastrada.");
        }
        Role role = new Role();
        role.setNome(nome);
        role.setDescricao(descricao);

        Role roleSalva = roleRepository.save(role);

        return new RoleResponseDTO(
                roleSalva.getId(),
                roleSalva.getNome(),
                roleSalva.getDescricao(),
                roleSalva.getAtivo()
        );
    }
    @Transactional
    public RoleResponseDTO inativarRole(UUID roleId){
        Role role = roleRepository.findById(roleId).orElseThrow(
                ()->new RoleNaoEncontradaException("Role não localizada")
        );
        role.setAtivo(false);
        return new RoleResponseDTO(
                role.getId(),
                role.getNome(),
                role.getDescricao(),
                role.getAtivo()
        );
    }

    @Transactional
    public RoleResponseDTO atualizar(UUID id, RoleAtualizacaoDTO roleAtualizacaoDTO) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new RoleNaoEncontradaException("Role não localizada."));

        if (roleAtualizacaoDTO.getNome() != null) {
            String nome = roleAtualizacaoDTO.getNome().trim().toUpperCase(Locale.ROOT);

            if (!nome.matches("[A-Z0-9_]+")) {
                throw new DadosInvalidosException(
                        "O nome da role contém caracteres inválidos."
                );
            }

            if (roleRepository.existsByNomeAndIdNot(nome, id)) {
                throw new RoleJaCadastradaException("Role já cadastrada");
            }

            role.setNome(nome);
        }

        if (roleAtualizacaoDTO.getDescricao() != null) {
            role.setDescricao(roleAtualizacaoDTO.getDescricao().trim());
        }

        return new RoleResponseDTO(
                role.getId(),
                role.getNome(),
                role.getDescricao(),
                role.getAtivo()
        );
    }

    @Transactional(readOnly = true)
    public List<RoleResponseDTO> listar(){
        List<Role> roles = roleRepository.findAll();
        List<RoleResponseDTO> resposta = new ArrayList<>();

        for(Role role : roles){
            RoleResponseDTO roleResponseDTO = new RoleResponseDTO(role.getId(),role.getNome(),role.getDescricao(),role.getAtivo());
            resposta.add(roleResponseDTO);
        }
        return resposta;
    }
}
