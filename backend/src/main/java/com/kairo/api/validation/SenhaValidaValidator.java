package com.kairo.api.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.nio.charset.StandardCharsets;

public class SenhaValidaValidator
        implements ConstraintValidator<SenhaValida, String> {

    @Override
    public boolean isValid(String senha, ConstraintValidatorContext context) {

        if (senha == null) {
            return true;
        }

        int quantidadeBytes = senha.getBytes(StandardCharsets.UTF_8).length;

        return quantidadeBytes <= 72;
    }
}