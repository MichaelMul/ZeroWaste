package com.recipe.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RecipeRequest {
    private List<String> ingredients;
    private String type; // "FOOD" or "DRINK"
    private String preferences; // Optional dietary preferences
}
