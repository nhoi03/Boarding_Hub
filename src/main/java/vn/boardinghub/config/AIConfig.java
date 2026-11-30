
package vn.boardinghub.config;

import vn.boardinghub.ai.model.AIModelProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class AIConfig {

    @Bean
    public RestClient ollamaRestClient(
            AIModelProperties properties
    ) {
        return RestClient.builder()
                .baseUrl(properties.getBaseUrl())
                .build();
    }
}
