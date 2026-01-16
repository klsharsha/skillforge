package com.skillforge.authbackend.security;

import com.skillforge.authbackend.repository.UserRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final UserRepository userRepository;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthFilter, UserRepository userRepository) {
        this.jwtAuthFilter = jwtAuthFilter;
        this.userRepository = userRepository;
    }

    @Bean
    public UserDetailsService userDetailsService() {
        return username -> userRepository.findByEmail(username)
                .map(user -> org.springframework.security.core.userdetails.User.builder()
                        .username(user.getEmail())
                        .password(user.getPassword())
                        .roles(user.getRole()) // Spring Security adds "ROLE_" prefix automatically usually, but let's
                                               // see.
                        .build())
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                    .requestMatchers("/error", "/error/**").permitAll()
                        .requestMatchers("/auth/**").permitAll()
                        .requestMatchers("/uploads/**").permitAll()
                        .requestMatchers("/student/**").hasAnyRole("STUDENT", "ADMIN")
                        .requestMatchers("/instructor/**").hasAnyRole("INSTRUCTOR", "ADMIN")
                        .requestMatchers("/admin/**").hasRole("ADMIN")
                    // API secured endpoints
                    .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/**").authenticated()
                    .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/**").authenticated()
                    .requestMatchers(org.springframework.http.HttpMethod.PUT, "/api/**").authenticated()
                    .requestMatchers(org.springframework.http.HttpMethod.DELETE, "/api/**").authenticated()
                        // Course Management
                        .requestMatchers(org.springframework.http.HttpMethod.GET, "/courses/**").authenticated()
                        .requestMatchers(org.springframework.http.HttpMethod.POST, "/courses/**")
                        .hasAnyRole("INSTRUCTOR", "ADMIN")
                        .requestMatchers(org.springframework.http.HttpMethod.PUT, "/courses/**")
                        .hasAnyRole("INSTRUCTOR", "ADMIN")
                        .requestMatchers(org.springframework.http.HttpMethod.DELETE, "/courses/**")
                        .hasAnyRole("INSTRUCTOR", "ADMIN")
                        // Quiz Management
                        .requestMatchers(org.springframework.http.HttpMethod.POST, "/quizzes/*/submit").authenticated()
                        .requestMatchers(org.springframework.http.HttpMethod.GET, "/quizzes/**").authenticated()
                        .requestMatchers(org.springframework.http.HttpMethod.POST, "/quizzes/**")
                        .hasAnyRole("INSTRUCTOR", "ADMIN")
                        .requestMatchers(org.springframework.http.HttpMethod.PUT, "/quizzes/**")
                        .hasAnyRole("INSTRUCTOR", "ADMIN")
                        .requestMatchers(org.springframework.http.HttpMethod.DELETE, "/quizzes/**")
                        .hasAnyRole("INSTRUCTOR", "ADMIN")
                        .anyRequest().authenticated())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService());
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
