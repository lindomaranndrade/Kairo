package com.kairo.api.controller;

import com.kairo.api.dto.RoleResponseDTO;
import com.kairo.api.dto.UsuarioAtualizacaoDTO;
import com.kairo.api.dto.UsuarioCadastroDTO;
import com.kairo.api.dto.UsuarioResponseDTO;
import com.kairo.api.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/usuarios")
public class UsuarioController {
    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService){
        this.usuarioService = usuarioService;
    }

    @GetMapping
    public ResponseEntity<List<UsuarioResponseDTO>> listar(){

        return ResponseEntity.ok(usuarioService.listar());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponseDTO> buscarId(@PathVariable UUID id){
        return ResponseEntity.ok(usuarioService.buscarId(id));
    }

    @GetMapping("/inativos")
    public ResponseEntity<List<UsuarioResponseDTO>> listarInativos(){
        return ResponseEntity.ok(usuarioService.listarInativos());
    }

    @PostMapping
    public ResponseEntity<UsuarioResponseDTO> cadastrar(@Valid @RequestBody UsuarioCadastroDTO usuarioCadastroDTO){
        UsuarioResponseDTO usuarioResponseDTO = usuarioService.cadastrar(usuarioCadastroDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioResponseDTO);
    }

    @PutMapping("/{id}")
    public ResponseEntity<UsuarioResponseDTO> atualizar(
            @PathVariable UUID id,
            @Valid @RequestBody UsuarioAtualizacaoDTO usuarioAtualizacaoDTO){
    UsuarioResponseDTO usuarioResponseDTO = usuarioService.atualizar(id,usuarioAtualizacaoDTO);
    return ResponseEntity.ok(usuarioResponseDTO);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable UUID id){
        usuarioService.excluir(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/reativar")
    public ResponseEntity<Void> reativar(@PathVariable UUID id){
        usuarioService.reativar(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{usuarioId}/roles/{roleId}")
    public ResponseEntity<Void> atribuirRole(
            @PathVariable UUID usuarioId,
            @PathVariable UUID roleId){
        usuarioService.atribuirRole(usuarioId,roleId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{usuarioId}/roles/{roleId}")
    public ResponseEntity<Void> removerRole(
            @PathVariable UUID usuarioId,
            @PathVariable UUID roleId){
        usuarioService.removerRole(usuarioId,roleId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{usuarioId}/roles")
    public ResponseEntity<Set<RoleResponseDTO>> listarRoles(
            @PathVariable UUID usuarioId){
        usuarioService.listarRoles(usuarioId);
        Set<RoleResponseDTO> roles = usuarioService.listarRoles(usuarioId);
        return ResponseEntity.ok(roles);
    }


}
