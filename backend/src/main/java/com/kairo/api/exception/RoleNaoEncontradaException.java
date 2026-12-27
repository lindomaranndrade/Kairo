package com.kairo.api.exception;

public class RoleNaoEncontradaException extends RuntimeException {
    public RoleNaoEncontradaException(String message) {
        super(message);
    }
}
