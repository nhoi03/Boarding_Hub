package vn.boardinghub.ai.dto;

import java.util.ArrayList;
import java.util.List;

public class AIChatRequest {

    private String message;
    private String context;
    private List<Turn> history = new ArrayList<>();

    public AIChatRequest() {
    }

    public AIChatRequest(String message) {
        this.message = message;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getContext() {
        return context;
    }

    public void setContext(String context) {
        this.context = context;
    }

    public List<Turn> getHistory() {
        return history;
    }

    public void setHistory(List<Turn> history) {
        this.history = history == null ? new ArrayList<>() : history;
    }

    public static class Turn {
        private String role;
        private String content;

        public String getRole() {
            return role;
        }

        public void setRole(String role) {
            this.role = role;
        }

        public String getContent() {
            return content;
        }

        public void setContent(String content) {
            this.content = content;
        }
    }
}