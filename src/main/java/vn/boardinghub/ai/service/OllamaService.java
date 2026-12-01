package vn.boardinghub.ai.service;

import vn.boardinghub.ai.model.AIModelProperties;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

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

    /**
     * Gửi câu hỏi tới Ollama và nhận câu trả lời.
     */
    public String chat(String message) {

        if (message == null || message.isBlank()) {
            throw new IllegalArgumentException(
                    "Tin nhắn không được để trống"
            );
        }

        // Kiểm tra cấu hình model
        if (properties.getModel() == null
                || properties.getModel().isBlank()) {

            throw new IllegalStateException(
                    "Chưa cấu hình tên AI model"
            );
        }

        // System Prompt dành riêng cho BoardingHub
        String systemPrompt = """
                Bạn là trợ lý AI của BoardingHub,
                một hệ thống quản lý phòng trọ và chi phí sinh hoạt.

                Nhiệm vụ của bạn:
                1. Hỗ trợ người dùng tìm hiểu về phòng trọ.
                2. Giải thích tiền thuê, điện, nước và các khoản phí.
                3. Hướng dẫn về hợp đồng thuê phòng.
                4. Hỗ trợ các vấn đề liên quan đến người thuê.
                5. Giải thích các tính năng của hệ thống BoardingHub.
                6. Trả lời bằng tiếng Việt rõ ràng, thân thiện.
                7. Nếu không có dữ liệu thực tế, hãy nói rõ
                   rằng bạn chưa có dữ liệu để xác nhận.

                Bạn không được tự ý khẳng định phòng còn trống,
                giá phòng thực tế, thông tin người thuê,
                hóa đơn hoặc giao dịch nếu chưa được cung cấp dữ liệu.

                Không được tự ý thực hiện giao dịch tài chính
                hoặc thay đổi dữ liệu hệ thống.
                """;

        // Tạo danh sách messages
        List<Map<String, String>> messages = List.of(

                Map.of(
                        "role", "system",
                        "content", systemPrompt
                ),

                Map.of(
                        "role", "user",
                        "content", message
                )
        );

        // Tạo request body
        Map<String, Object> requestBody = Map.of(

                "model", properties.getModel(),

                "messages", messages,

                "stream", false,

                "options", Map.of(
                        "temperature",
                        properties.getTemperature()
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

            String reply = content.toString();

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
}