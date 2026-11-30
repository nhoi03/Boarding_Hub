
package vn.boardinghub.ai.controller;

import vn.boardinghub.ai.dto.AIChatRequest;
import vn.boardinghub.ai.dto.AIChatResponse;
import vn.boardinghub.ai.service.OllamaService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AIController {

    private final OllamaService ollamaService;

    public AIController(OllamaService ollamaService) {
        this.ollamaService = ollamaService;
    }

    /**
     * API chat với AI BoardingHub.
     */
    @PostMapping("/chat")
    public ResponseEntity<AIChatResponse> chat(
            @RequestBody AIChatRequest request
    ) {

        // Kiểm tra request
        if (request == null
                || request.getMessage() == null
                || request.getMessage().isBlank()) {

            return ResponseEntity.badRequest()
                    .body(new AIChatResponse(
                            "Tin nhắn không được để trống"
                    ));
        }

        try {

            // Gọi Service xử lý AI
            String reply = ollamaService.chat(
                    request.getMessage()
            );

            // Trả kết quả về client
            AIChatResponse response =
                    new AIChatResponse(reply);

            return ResponseEntity.ok(response);

        } catch (Exception e) {

            // Nếu AI xảy ra lỗi
            return ResponseEntity.internalServerError()
                    .body(new AIChatResponse(
                            "Không thể kết nối AI. "
                            + "Vui lòng thử lại sau."
                    ));
        }
    }
}
