package com.recipe.service;

import com.recipe.dto.RecipeRequest;
import com.recipe.dto.RecipeResponse;
import com.recipe.model.Recipe;
import com.recipe.repository.RecipeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class RecipeService {
    
    @Autowired
    private RecipeRepository recipeRepository;
    
    @Value("${ai.python.api.url:}")
    private String pythonApiUrl;
    
    @Value("${ai.api.key:}")
    private String apiKey;
    
    @Value("${ai.api.url}")
    private String apiUrl;
    
    @Value("${ai.api.model}")
    private String apiModel;
    
    private final WebClient webClient;
    private final ObjectMapper objectMapper;
    
    public RecipeService() {
        this.webClient = WebClient.builder().build();
        this.objectMapper = new ObjectMapper();
    }
    
    public RecipeResponse generateRecipe(RecipeRequest request) {
        try {
            // Try Python API first if configured
            if (pythonApiUrl != null && !pythonApiUrl.isEmpty()) {
                try {
                    Recipe recipe = callPythonApi(request);
                    Recipe savedRecipe = recipeRepository.save(recipe);
                    return convertToResponse(savedRecipe);
                } catch (Exception pythonEx) {
                    System.out.println("Python API failed, trying OpenAI: " + pythonEx.getMessage());
                }
            }
            
            // Fallback to OpenAI
            String prompt = createPrompt(request);
            String aiResponse = callAiApi(prompt);
            Recipe recipe = parseAiResponse(aiResponse, request.getType());
            Recipe savedRecipe = recipeRepository.save(recipe);
            return convertToResponse(savedRecipe);
        } catch (Exception e) {
            return generateFallbackRecipe(request);
        }
    }
    
    private String createPrompt(RecipeRequest request) {
        String ingredientsList = String.join(", ", request.getIngredients());
        
        StringBuilder prompt = new StringBuilder();
        prompt.append("Create a delicious food recipe using these ingredients: ")
              .append(ingredientsList).append(". ");
        
        if (request.getPreferences() != null && !request.getPreferences().isEmpty()) {
            prompt.append("Consider these preferences: ").append(request.getPreferences()).append(". ");
        }
        
        prompt.append("Provide the response in this exact format:\n")
              .append("Recipe Name: [name]\n")
              .append("Ingredients:\n[list of ingredients with quantities]\n")
              .append("Instructions:\n[step by step instructions]\n")
              .append("Preparation Time: [time]\n")
              .append("Serving Size: [servings]\n")
              .append("Difficulty: [Easy/Medium/Hard]");
        
        return prompt.toString();
    }
    
    private Recipe callPythonApi(RecipeRequest request) throws Exception {
        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("ingredients", request.getIngredients());
        if (request.getPreferences() != null && !request.getPreferences().isEmpty()) {
            requestBody.put("preferences", request.getPreferences());
        }
        
        String response = webClient.post()
            .uri(pythonApiUrl)
            .header("Content-Type", "application/json")
            .bodyValue(requestBody)
            .retrieve()
            .bodyToMono(String.class)
            .block();
        
        JsonNode jsonNode = objectMapper.readTree(response);
        Recipe recipe = new Recipe();
        recipe.setName(jsonNode.get("name").asText());
        recipe.setType(request.getType());
        recipe.setIngredients(jsonNode.get("ingredients").asText());
        recipe.setInstructions(jsonNode.get("instructions").asText());
        recipe.setPreparationTime(jsonNode.get("preparationTime").asText());
        recipe.setServingSize(jsonNode.get("servingSize").asText());
        recipe.setDifficulty(jsonNode.get("difficulty").asText());
        
        return recipe;
    }
    
    private String callAiApi(String prompt) throws Exception {
        if (apiKey == null || apiKey.isEmpty() || apiKey.equals("your-openai-api-key-here")) {
            throw new Exception("API key not configured");
        }
        
        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", apiModel);
        requestBody.put("messages", List.of(
            Map.of("role", "user", "content", prompt)
        ));
        requestBody.put("max_tokens", 1000);
        
        String response = webClient.post()
            .uri(apiUrl)
            .header("Authorization", "Bearer " + apiKey)
            .header("Content-Type", "application/json")
            .bodyValue(requestBody)
            .retrieve()
            .bodyToMono(String.class)
            .block();
        
        JsonNode jsonNode = objectMapper.readTree(response);
        return jsonNode.get("choices").get(0).get("message").get("content").asText();
    }
    
    private Recipe parseAiResponse(String aiResponse, String type) {
        Recipe recipe = new Recipe();
        recipe.setType(type);
        
        String[] lines = aiResponse.split("\n");
        StringBuilder ingredients = new StringBuilder();
        StringBuilder instructions = new StringBuilder();
        boolean inIngredients = false;
        boolean inInstructions = false;
        
        for (String line : lines) {
            line = line.trim();
            
            if (line.startsWith("Recipe Name:")) {
                recipe.setName(line.substring("Recipe Name:".length()).trim());
            } else if (line.startsWith("Ingredients:")) {
                inIngredients = true;
                inInstructions = false;
            } else if (line.startsWith("Instructions:")) {
                inInstructions = true;
                inIngredients = false;
            } else if (line.startsWith("Preparation Time:")) {
                recipe.setPreparationTime(line.substring("Preparation Time:".length()).trim());
            } else if (line.startsWith("Serving Size:")) {
                recipe.setServingSize(line.substring("Serving Size:".length()).trim());
            } else if (line.startsWith("Difficulty:")) {
                recipe.setDifficulty(line.substring("Difficulty:".length()).trim());
            } else if (inIngredients && !line.isEmpty()) {
                ingredients.append(line).append("\n");
            } else if (inInstructions && !line.isEmpty()) {
                instructions.append(line).append("\n");
            }
        }
        
        recipe.setIngredients(ingredients.toString().trim());
        recipe.setInstructions(instructions.toString().trim());
        
        return recipe;
    }
    
    private RecipeResponse generateFallbackRecipe(RecipeRequest request) {
        Recipe recipe = new Recipe();
        recipe.setName("Custom " + request.getType());
        recipe.setType(request.getType());
        recipe.setIngredients(String.join("\n", request.getIngredients()));
        recipe.setInstructions("Mix all ingredients together and enjoy!");
        recipe.setPreparationTime("15 minutes");
        recipe.setServingSize("2 servings");
        recipe.setDifficulty("Easy");
        
        Recipe savedRecipe = recipeRepository.save(recipe);
        return convertToResponse(savedRecipe);
    }
    
    public List<RecipeResponse> getAllRecipes() {
        return recipeRepository.findAll().stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    public Optional<RecipeResponse> getRecipeById(Long id) {
        return recipeRepository.findById(id)
            .map(this::convertToResponse);
    }
    
    public List<RecipeResponse> getRecipesByType(String type) {
        return recipeRepository.findByType(type).stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    public void deleteRecipe(Long id) {
        recipeRepository.deleteById(id);
    }
    
    private RecipeResponse convertToResponse(Recipe recipe) {
        RecipeResponse response = new RecipeResponse();
        response.setId(recipe.getId());
        response.setName(recipe.getName());
        response.setType(recipe.getType());
        response.setIngredients(recipe.getIngredients());
        response.setInstructions(recipe.getInstructions());
        response.setPreparationTime(recipe.getPreparationTime());
        response.setServingSize(recipe.getServingSize());
        response.setDifficulty(recipe.getDifficulty());
        return response;
    }
}
