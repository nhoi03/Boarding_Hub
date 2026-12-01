package vn.boardinghub.ai.config;

import vn.boardinghub.ai.model.AIModelProperties;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class AIConfig {

    @Bean
    public RestClient restClient(AIModelProperties properties) {

        return RestClient.builder()
                .baseUrl(properties.getBaseUrl())
                .build();
    }
}