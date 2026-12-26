package com.kairo.api.exception;

public class UsuarioJaInativoException extends RuntimeException{
    public UsuarioJaInativoException(String mensagem){
        super(mensagem);
    }
}
