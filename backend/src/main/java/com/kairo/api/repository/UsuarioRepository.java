package com.kairo.api.repository;

import com.kairo.api.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface UsuarioRepository extends JpaRepository<Usuario,UUID> {
    boolean existsByEmail(String email);
    boolean existsByEmailAndIdNot(String email, UUID id);
    List<Usuario> findAllByAtivoTrue();
    List<Usuario> findAllByAtivoIsFalse();
}
