package vn.boardinghub;
import vn.boardinghub.ai.model.AIModelProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(AIModelProperties.class)
public class BoardingHubApplication { public static void main(String[] args){SpringApplication.run(BoardingHubApplication.class,args);} }
