package vn.boardinghub.ai.service;

import vn.boardinghub.ai.dto.AIChatRequest;
import vn.boardinghub.ai.model.AIModelProperties;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class OllamaService {

    private final RestClient restClient;
    private final AIModelProperties properties;

    public OllamaService(
            RestClient restClient,
            AIModelProperties properties
    ) {
        this.restClient = restClient;
        this.properties = properties;
    }

    public String modelName() {
        return properties.getModel();
    }

    public boolean reachable() {
        try {
            restClient.get()
                    .uri("/api/tags")
                    .retrieve()
                    .toBodilessEntity();
            return true;
        } catch (Exception ignored) {
            return false;
        }
    }

    /**
     * Gửi câu hỏi tới Ollama và nhận câu trả lời.
     */
    public String chat(AIChatRequest request) {
        String message = request == null ? null : request.getMessage();

        if (message == null || message.isBlank()) {
            throw new IllegalArgumentException(
                    "Tin nhắn không được để trống"
            );
        }

        if (properties.getModel() == null
                || properties.getModel().isBlank()) {

            throw new IllegalStateException(
                    "Chưa cấu hình tên AI model"
            );
        }

        String systemPrompt = knowledge();

        String context = request.getContext();
        if (context != null && !context.isBlank()) {
            systemPrompt = systemPrompt + "\n\nSổ đang mở:\n" + clip(context, 8000);
        }

        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of("role", "system", "content", systemPrompt));

        List<AIChatRequest.Turn> history = request.getHistory();
        if (history != null) {
            int from = Math.max(0, history.size() - 8);
            for (int i = from; i < history.size(); i++) {
                AIChatRequest.Turn turn = history.get(i);
                if (turn == null || turn.getContent() == null || turn.getContent().isBlank()) {
                    continue;
                }
                String role = "assistant".equals(turn.getRole()) ? "assistant" : "user";
                messages.add(Map.of("role", role, "content", clip(turn.getContent(), 2000)));
            }
        }

        messages.add(Map.of("role", "user", "content", clip(message, 2000)));

        // Tạo request body
        Map<String, Object> requestBody = Map.of(

                "model", properties.getModel(),

                "messages", messages,

                "stream", false,

                "options", Map.of(
                        "temperature",
                        properties.getTemperature(),
                        "num_ctx",
                        8192
                )
        );

        try {

            System.out.println("========== OLLAMA REQUEST ==========");
            System.out.println("Model: " + properties.getModel());
            System.out.println("Message: " + message);

            // Gửi HTTP POST đến Ollama
            Map<String, Object> response =
                    restClient.post()
                            .uri("/api/chat")
                            .body(requestBody)
                            .retrieve()
                            .body(Map.class);

            // Kiểm tra response
            if (response == null) {

                throw new RuntimeException(
                        "Ollama không trả về dữ liệu"
                );
            }

            // Lấy object message
            Object messageObject = response.get("message");

            if (!(messageObject instanceof Map<?, ?> responseMessage)) {

                throw new RuntimeException(
                        "Không tìm thấy message trong response Ollama"
                );
            }

            // Lấy content
            Object content = responseMessage.get("content");

            if (content == null
                    || content.toString().isBlank()) {

                throw new RuntimeException(
                        "Ollama trả về nội dung rỗng"
                );
            }

            String reply = content.toString()
                    .replaceAll("(?s)<think>.*?</think>", "")
                    .trim();

            if (reply.isBlank()) {
                throw new RuntimeException(
                        "Ollama trả về nội dung rỗng"
                );
            }

            System.out.println("========== OLLAMA RESPONSE ==========");
            System.out.println(reply);

            return reply;

        } catch (Exception e) {

            System.err.println("========== OLLAMA ERROR ==========");
            System.err.println("Message: " + e.getMessage());

            e.printStackTrace();

            throw new RuntimeException(
                    "Lỗi khi gọi Ollama: " + e.getMessage(),
                    e
            );
        }
    }

    private static String knowledge() {
        try (var in = OllamaService.class.getResourceAsStream("/ai/boardinghub-knowledge.txt")) {
            if (in == null) {
                return "Bạn là trợ lý BoardingHub. Trả lời tiếng Việt theo sổ được cung cấp, không bịa số liệu.";
            }
            return new String(in.readAllBytes(), StandardCharsets.UTF_8).trim();
        } catch (Exception e) {
            return "Bạn là trợ lý BoardingHub. Trả lời tiếng Việt theo sổ được cung cấp, không bịa số liệu.";
        }
    }

    private static String clip(String value, int max) {
        String trimmed = value.trim();
        return trimmed.length() <= max ? trimmed : trimmed.substring(0, max);
    }
}