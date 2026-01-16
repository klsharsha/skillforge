package com.skillforge.authbackend.service;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import com.google.gson.JsonElement;
import com.google.gson.JsonParser;
import com.google.gson.stream.JsonReader;
import okhttp3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.StringReader;
import java.util.concurrent.TimeUnit;

@Service
public class GeminiAIService {

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    private final OkHttpClient httpClient;
    private final Gson gson;

    public GeminiAIService() {
        this.httpClient = new OkHttpClient.Builder()
                .connectTimeout(30, TimeUnit.SECONDS)
                .writeTimeout(30, TimeUnit.SECONDS)
                .readTimeout(60, TimeUnit.SECONDS)
                .build();
        this.gson = new Gson();
    }

    /**
     * Generate quiz questions using Gemini AI
     * @param topicContent The content/description of the topic
     * @param topicTitle The title of the topic
     * @param numberOfQuestions Number of questions to generate
     * @param difficulty Difficulty level (EASY, MEDIUM, HARD)
     * @return JSON string containing generated questions
     */
    public String generateQuizQuestions(String topicContent, String topicTitle, int numberOfQuestions, String difficulty) throws IOException {
        String prompt = buildPrompt(topicContent, topicTitle, numberOfQuestions, difficulty);
        
        JsonObject requestBody = new JsonObject();
        JsonArray contents = new JsonArray();
        JsonObject content = new JsonObject();
        content.addProperty("role", "user");
        JsonArray parts = new JsonArray();
        JsonObject part = new JsonObject();
        
        part.addProperty("text", prompt);
        parts.add(part);
        content.add("parts", parts);
        contents.add(content);
        requestBody.add("contents", contents);
        
        // Add generation config for better JSON response
        JsonObject generationConfig = new JsonObject();
        generationConfig.addProperty("temperature", 0.7);
        generationConfig.addProperty("topK", 40);
        generationConfig.addProperty("topP", 0.95);
        generationConfig.addProperty("maxOutputTokens", 8192);  // Increased to allow longer responses
        requestBody.add("generationConfig", generationConfig);

        String requestJson = gson.toJson(requestBody);

        // Build candidate URLs to try (handle -latest, -001, and API v1/v1beta)
        String[] modelCandidates;
        if (apiUrl.contains("-latest")) {
            modelCandidates = new String[] {
                    apiUrl,                                      // e.g., .../gemini-1.5-flash-latest:generateContent
                    apiUrl.replace("-latest", ""),            // e.g., .../gemini-1.5-flash:generateContent
                    apiUrl.replace("-latest", "-001")         // e.g., .../gemini-1.5-flash-001:generateContent
            };
        } else if (apiUrl.matches(".*gemini-1\\.5-[a-z]+(:.*)?$")) {
            // If explicitly set without -latest, try also -001
            int idx = apiUrl.lastIndexOf(":");
            String base = idx > 0 ? apiUrl.substring(0, idx) : apiUrl;
            String suffix = idx > 0 ? apiUrl.substring(idx) : ":generateContent";
            modelCandidates = new String[] {
                    apiUrl,
                    base + "-001" + suffix
            };
        } else {
            modelCandidates = new String[] { apiUrl };
        }

        String[] versionCandidates = new String[] {
                apiUrl.replace("/v1beta/", "/v1beta/"), // as-is
                apiUrl.replace("/v1beta/", "/v1/")       // try stable v1
        };

        IOException lastError = null;
        for (String versioned : versionCandidates) {
            // Replace only the version part for each model candidate
            for (String modelUrl : modelCandidates) {
                // Align version prefix from the original apiUrl
                String candidate = modelUrl;
                if (apiUrl.contains("/v1beta/") && versioned.contains("/v1/")) {
                    candidate = modelUrl.replace("/v1beta/", "/v1/");
                } else if (apiUrl.contains("/v1/") && versioned.contains("/v1beta/")) {
                    candidate = modelUrl.replace("/v1/", "/v1beta/");
                }

                String urlWithKey = candidate + "?key=" + apiKey;
                try (Response response = httpClient.newCall(buildRequest(urlWithKey, requestJson)).execute()) {
                    if (response.isSuccessful()) {
                        String responseBody = response.body().string();
                        return extractTextFromResponse(responseBody);
                    }
                    String errBody = response.body() != null ? response.body().string() : "";
                    lastError = new IOException("Gemini API call failed: " + response.code() + " - " + response.message() + (errBody.isEmpty() ? "" : (" | Body: " + errBody)));
                } catch (IOException io) {
                    lastError = io;
                }
            }
        }

        // Final fallback: try explicit known models on both API versions
        String[] explicitModels = new String[] { "gemini-flash-latest" };
        String[] apiVersions = new String[] { "v1beta", "v1" };
        for (String ver : apiVersions) {
            for (String model : explicitModels) {
                String url = String.format("https://generativelanguage.googleapis.com/%s/models/%s:generateContent?key=%s", ver, model, apiKey);
                try (Response response = httpClient.newCall(buildRequest(url, requestJson)).execute()) {
                    if (response.isSuccessful()) {
                        String responseBody = response.body().string();
                        return extractTextFromResponse(responseBody);
                    }
                    String errBody = response.body() != null ? response.body().string() : "";
                    lastError = new IOException("Gemini API call failed (explicit "+model+"/"+ver+"): " + response.code() + " - " + response.message() + (errBody.isEmpty() ? "" : (" | Body: " + errBody)));
                } catch (IOException io) {
                    lastError = io;
                }
            }
        }

        // If all attempts failed
        if (lastError != null) throw lastError;
        throw new IOException("Gemini API call failed: no valid URL candidates");
    }

    private Request buildRequest(String urlWithKey, String jsonBody) {
        return new Request.Builder()
                .url(urlWithKey)
                .post(RequestBody.create(
                        jsonBody,
                        MediaType.parse("application/json")
                ))
                .build();
    }

    /**
     * Build the prompt for Gemini AI
     */
    private String buildPrompt(String topicContent, String topicTitle, int numberOfQuestions, String difficulty) {
        return String.format("""
                You are an expert quiz generator. Generate %d multiple-choice questions for a topic titled "%s" with difficulty level %s.
                
                Topic Content:
                %s
                
                IMPORTANT: You must return ONLY a valid JSON array. Do not include any explanations, markdown formatting, or text outside the JSON.
                
                The JSON must follow this EXACT structure:
                [
                  {
                    "questionText": "What is...?",
                    "options": ["Option A", "Option B", "Option C", "Option D"],
                    "correctAnswer": "Option A",
                    "explanation": "This is correct because...",
                    "categories": ["%s"]
                  }
                ]
                
                Requirements:
                1. Each question must have exactly 4 options
                2. correctAnswer must be one of the options (exact match)
                3. Include a brief explanation for each answer
                4. Set categories to ["%s"] for all questions
                5. Make questions relevant to the topic content
                6. Questions should test understanding, not just memorization
                7. Return ONLY the JSON array, nothing else
                
                Generate %d questions now:
                """, 
                numberOfQuestions, 
                topicTitle, 
                difficulty, 
                topicContent,
                difficulty,
                difficulty,
                numberOfQuestions
        );
    }

    /**
     * Extract the generated text from Gemini API response
     */
    private String extractTextFromResponse(String responseBody) {
        JsonObject response = gson.fromJson(responseBody, JsonObject.class);
        
        if (response.has("candidates")) {
            JsonArray candidates = response.getAsJsonArray("candidates");
            if (candidates.size() > 0) {
                JsonObject candidate = candidates.get(0).getAsJsonObject();
                if (candidate.has("content")) {
                    JsonObject content = candidate.getAsJsonObject("content");
                    if (content.has("parts")) {
                        JsonArray parts = content.getAsJsonArray("parts");
                        if (parts.size() > 0) {
                            JsonObject part = parts.get(0).getAsJsonObject();
                            if (part.has("text")) {
                                String text = part.get("text").getAsString();
                                // Clean up the response - remove markdown code blocks if present
                                text = text.trim();
                                if (text.startsWith("```json")) {
                                    text = text.substring(7);
                                }
                                if (text.startsWith("```")) {
                                    text = text.substring(3);
                                }
                                if (text.endsWith("```")) {
                                    text = text.substring(0, text.length() - 3);
                                }
                                return text.trim();
                            }
                        }
                    }
                }
            }
        }
        
        throw new RuntimeException("Failed to extract text from Gemini response");
    }

    /**
     * Validate if the generated questions are in correct JSON format
     */
    public boolean validateQuestionFormat(String questionsJson) {
        try {
            JsonArray questions = gson.fromJson(questionsJson, JsonArray.class);
            if (questions == null || questions.size() == 0) {
                return false;
            }

            JsonObject first = questions.get(0).getAsJsonObject();
            // Accept alternative field names for question text
            boolean hasQuestionText = first.has("questionText") || first.has("question") || first.has("text");
            if (!hasQuestionText) return false;

            // Accept options or choices, require at least 4
            JsonArray options = first.has("options") ? first.getAsJsonArray("options") : first.getAsJsonArray("choices");
            if (options == null || options.size() < 4) return false;

            // Determine correct answer via string, index, or letter
            String correctStr = null;
            Integer correctIdx = null;
            if (first.has("correctAnswer")) {
                correctStr = first.get("correctAnswer").getAsString();
            } else if (first.has("answer")) {
                correctStr = first.get("answer").getAsString();
                // Map A/B/C/D to index if applicable
                if (correctStr != null) {
                    String s = correctStr.trim();
                    if (s.length() == 1) {
                        char c = Character.toUpperCase(s.charAt(0));
                        if (c >= 'A' && c <= 'D') correctIdx = c - 'A';
                    }
                }
            } else if (first.has("correctAnswerIndex")) {
                correctIdx = first.get("correctAnswerIndex").getAsInt();
            } else if (first.has("answerIndex")) {
                correctIdx = first.get("answerIndex").getAsInt();
            }

            // Validate membership
            if (correctIdx != null) {
                // Accept 0 or 1-based indexes
                if (correctIdx < 0) return false;
                int idx = correctIdx >= options.size() ? correctIdx - 1 : correctIdx;
                return idx >= 0 && idx < options.size();
            }

            if (correctStr != null) {
                String target = correctStr.trim();
                for (int i = 0; i < options.size(); i++) {
                    String opt = options.get(i).getAsString().trim();
                    if (opt.equalsIgnoreCase(target)) {
                        return true;
                    }
                }
                return false;
            }
            return false;
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Sanitize raw AI output to a pure JSON array string.
     * - Strips extra text around JSON
     * - Extracts `questions` array if response is an object
     */
    public String sanitizeQuestionsJson(String raw) {
        if (raw == null) return null;
        String text = raw.trim();

        // Attempt direct parse as array
        try {
            JsonArray arr = gson.fromJson(text, JsonArray.class);
            if (arr != null) {
                return gson.toJson(arr);
            }
        } catch (Exception ignored) {}

        // Lenient parse (allows trailing commas etc.)
        try {
            JsonReader reader = new JsonReader(new StringReader(text));
            reader.setLenient(true);
            JsonElement el = JsonParser.parseReader(reader);
            if (el != null && el.isJsonArray()) {
                return gson.toJson(el.getAsJsonArray());
            }
        } catch (Exception ignored) {}

        // If object with questions field
        try {
            JsonObject obj = gson.fromJson(text, JsonObject.class);
            if (obj != null && obj.has("questions")) {
                JsonArray arr = obj.getAsJsonArray("questions");
                if (arr != null) {
                    return gson.toJson(arr);
                }
            }
        } catch (Exception ignored) {}

        // Fallback: take substring between first '[' and last ']'
        int start = text.indexOf('[');
        int end = text.lastIndexOf(']');
        if (start >= 0 && end > start) {
            String slice = text.substring(start, end + 1);
            try {
                JsonArray arr = gson.fromJson(slice, JsonArray.class);
                if (arr != null) {
                    return gson.toJson(arr);
                }
            } catch (Exception ignored) {}
            try {
                JsonReader reader = new JsonReader(new StringReader(slice));
                reader.setLenient(true);
                JsonElement el = JsonParser.parseReader(reader);
                if (el != null && el.isJsonArray()) {
                    return gson.toJson(el.getAsJsonArray());
                }
            } catch (Exception ignored) {}
        }

        // If all attempts fail, return original
        return raw;
    }
}
