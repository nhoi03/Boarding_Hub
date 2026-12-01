
package vn.boardinghub.security;

import vn.boardinghub.security.jwt.JwtAuthFilter;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain security(
            HttpSecurity http,
            JwtAuthFilter jwt
    ) throws Exception {

        return http

                // Tạm disable CSRF cho API REST dùng JWT
                .csrf(csrf -> csrf.disable())

                // Cấu hình CORS
                .cors(cors -> {})

                // Không sử dụng Session
                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                // Phân quyền endpoint
                .authorizeHttpRequests(auth -> auth

                        // API AI: tạm thời cho phép test không cần JWT
                        .requestMatchers("/api/ai/**").permitAll()

                        // API authentication
                        .requestMatchers("/api/v1/auth/**").permitAll()

                        // Swagger
                        .requestMatchers(
                                "/swagger-ui/**",
                                "/v3/api-docs/**"
                        ).permitAll()

                        // Health check
                        .requestMatchers("/actuator/health").permitAll()

                        // Các API khác yêu cầu đăng nhập
                        .anyRequest().authenticated()
                )

                // JWT Filter
                .addFilterBefore(
                        jwt,
                        UsernamePasswordAuthenticationFilter.class
                )

                .build();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
