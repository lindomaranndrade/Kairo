package com.kairo.api.controller;

import com.kairo.api.dto.RoleAtualizacaoDTO;
import com.kairo.api.dto.RoleCadastroDTO;
import com.kairo.api.dto.RoleResponseDTO;
import com.kairo.api.service.RoleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/roles")
public class RoleController {

    private final RoleService roleService;

    public RoleController(RoleService roleService){
        this.roleService = roleService;
    }

    @PostMapping
    public ResponseEntity<RoleResponseDTO> cadastrar(
            @RequestBody @Valid RoleCadastroDTO dados) {

        RoleResponseDTO roleResponseDTO = roleService.cadastrar(dados);

        return ResponseEntity.status(HttpStatus.CREATED).body(roleResponseDTO);
    }

    @PatchMapping("/{id}")
    public ResponseEntity<RoleResponseDTO> atualizar(
            @PathVariable UUID id,
            @RequestBody @Valid RoleAtualizacaoDTO roleAtualizacaoDTO) {

        RoleResponseDTO roleResponseDTO = roleService.atualizar(id, roleAtualizacaoDTO);

        return ResponseEntity.ok(roleResponseDTO);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<RoleResponseDTO> inativar(
            @PathVariable UUID id){
        RoleResponseDTO roleResponseDTO = roleService.inativarRole(id);
        return  ResponseEntity.ok(roleResponseDTO);
    }

    @GetMapping
    public ResponseEntity<List<RoleResponseDTO>> listar(){
        return ResponseEntity.ok(roleService.listar());
    }

}
