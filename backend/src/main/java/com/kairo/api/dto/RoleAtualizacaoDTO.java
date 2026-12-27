package com.kairo.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RoleAtualizacaoDTO {

    @Size(max = 50)
    private String nome;

    @Size(max = 255)
    private String descricao;
}
