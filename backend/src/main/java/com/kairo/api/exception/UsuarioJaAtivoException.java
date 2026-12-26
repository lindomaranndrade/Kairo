package com.kairo.api.exception;

public class UsuarioJaAtivoException extends RuntimeException{
    public UsuarioJaAtivoException(String mensagem){
        super(mensagem);
    }
}
