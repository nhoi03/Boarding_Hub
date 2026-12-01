package vn.boardinghub;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class BoardingHubApplication {

    public static void main(String[] args) {
        SpringApplication.run(BoardingHubApplication.class, args);
    }
}