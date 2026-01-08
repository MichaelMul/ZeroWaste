package com.recipe.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RecipeResponse {
    private Long id;
    private String name;
    private String type;
    private String ingredients;
    private String instructions;
    private String preparationTime;
    private String servingSize;
    private String difficulty;
}
