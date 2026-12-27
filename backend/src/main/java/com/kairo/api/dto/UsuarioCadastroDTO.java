package com.kairo.api.dto;

import com.kairo.api.validation.SenhaValida;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UsuarioCadastroDTO {
    @NotBlank
    @Size(min= 3, max = 150)
    private String nome;

    @Email
    @NotBlank
    @Size(max = 254)
    private String email;

    @NotBlank
    @Size(min = 8)
    @SenhaValida
    private String senha;

}
