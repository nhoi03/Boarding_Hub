package vn.boardinghub.ai.controller;

import vn.boardinghub.ai.service.OllamaService;
import vn.boardinghub.ai.dto.AIChatRequest;
import vn.boardinghub.ai.dto.AIChatResponse;
import vn.boardinghub.ai.dto.AIStatusResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AIController {

    private final OllamaService ollamaService;

    public AIController(OllamaService ollamaService) {
        this.ollamaService = ollamaService;
    }

    @GetMapping("/status")
    public AIStatusResponse status() {
        return new AIStatusResponse(ollamaService.modelName(), ollamaService.reachable());
    }

    @PostMapping("/chat")
    public ResponseEntity<AIChatResponse> chat(
            @RequestBody AIChatRequest request) {

        System.out.println("========== AI CONTROLLER ==========");
        System.out.println("Message: " + request.getMessage());

        try {
            String reply = ollamaService.chat(request);

            System.out.println("AI REPLY: " + reply);

            return ResponseEntity.ok(new AIChatResponse(reply));

        } catch (Exception e) {

            System.err.println("========== AI CONTROLLER ERROR ==========");
            e.printStackTrace();

            return ResponseEntity.internalServerError()
                    .body(new AIChatResponse(e.getMessage()));
        }
    }
}