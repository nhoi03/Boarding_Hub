package vn.boardinghub.shared.exception;

import jakarta.servlet.http.HttpServletRequest;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.dao.DataIntegrityViolationException;

import java.util.List;

import vn.boardinghub.shared.api.ApiError;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log =
            LoggerFactory.getLogger(GlobalExceptionHandler.class);

    // Business exception
    @ExceptionHandler(BusinessException.class)
    ResponseEntity<ApiError> business(
            BusinessException e,
            HttpServletRequest req) {

        log.warn("Business exception: {}", e.getMessage());

        return ResponseEntity
                .status(e.getStatus())
                .body(ApiError.of(
                        e.getCode(),
                        e.getMessage(),
                        List.of(),
                        req.getRequestURI()
                ));
    }

    // Validation exception
    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ApiError> validation(
            MethodArgumentNotValidException e,
            HttpServletRequest req) {

        var errors = e.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(x -> new ApiError.FieldError(
                        x.getField(),
                        x.getDefaultMessage()
                ))
                .toList();

        log.warn("Validation error: {}", errors);

        return ResponseEntity
                .badRequest()
                .body(ApiError.of(
                        "VALIDATION_ERROR",
                        "Input validation failed",
                        errors,
                        req.getRequestURI()
                ));
    }

    // Illegal argument
    @ExceptionHandler(IllegalArgumentException.class)
    ResponseEntity<ApiError> invalid(
            IllegalArgumentException e,
            HttpServletRequest req) {

        log.warn("Invalid argument: {}", e.getMessage());

        return ResponseEntity
                .badRequest()
                .body(ApiError.of(
                        "BAD_REQUEST",
                        e.getMessage(),
                        List.of(),
                        req.getRequestURI()
                ));
    }

    // Database integrity violation
    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<ApiError> integrity(
            DataIntegrityViolationException e,
            HttpServletRequest req) {

        log.error("Database integrity violation", e);

        return ResponseEntity
                .status(409)
                .body(ApiError.of(
                        "DATA_CONFLICT",
                        "Data constraint conflict",
                        List.of(),
                        req.getRequestURI()
                ));
    }

    // All unexpected exceptions
    @ExceptionHandler(Exception.class)
    ResponseEntity<ApiError> unknown(
            Exception e,
            HttpServletRequest req) {

        // IMPORTANT: Print full exception and stack trace
        log.error(
                "========== UNEXPECTED ERROR ==========\nPath: {}\n",
                req.getRequestURI(),
                e
        );

        return ResponseEntity
                .status(500)
                .body(ApiError.of(
                        "INTERNAL_ERROR",
                        "Unexpected server error",
                        List.of(),
                        req.getRequestURI()
                ));
    }
}