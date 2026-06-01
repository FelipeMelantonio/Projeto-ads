package br.com.apo_backend.exception;

public class InvalidStatusException extends BusinessException {
    public InvalidStatusException(String message) {
        super(message);
    }
}
