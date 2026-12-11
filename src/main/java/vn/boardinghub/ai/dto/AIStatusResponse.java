package vn.boardinghub.ai.dto;

public class AIStatusResponse {

    private String model;
    private boolean online;

    public AIStatusResponse() {
    }

    public AIStatusResponse(String model, boolean online) {
        this.model = model;
        this.online = online;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public boolean isOnline() {
        return online;
    }

    public void setOnline(boolean online) {
        this.online = online;
    }
}
