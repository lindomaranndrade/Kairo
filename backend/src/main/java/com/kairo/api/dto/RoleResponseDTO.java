package com.kairo.api.dto;

import java.util.UUID;

public record RoleResponseDTO(
        UUID id,
        String nome,
        String descricao,
        Boolean ativo
) {
}
