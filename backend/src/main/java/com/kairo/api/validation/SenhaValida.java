package com.kairo.api.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.*;

@Documented
@Constraint(validatedBy = SenhaValidaValidator.class)
@Target({ElementType.FIELD})
@Retention(RetentionPolicy.RUNTIME)
public @interface SenhaValida {

    String message() default "A senha ultrapassa o limite de 72 bytes.";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}