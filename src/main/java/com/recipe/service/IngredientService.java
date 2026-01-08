package com.recipe.service;

import com.recipe.model.Ingredient;
import com.recipe.repository.IngredientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class IngredientService {
    
    @Autowired
    private IngredientRepository ingredientRepository;
    
    public List<Ingredient> getAllIngredients() {
        return ingredientRepository.findAll();
    }
    
    public Optional<Ingredient> getIngredientById(Long id) {
        return ingredientRepository.findById(id);
    }
    
    public Ingredient saveIngredient(Ingredient ingredient) {
        return ingredientRepository.save(ingredient);
    }
    
    public void deleteIngredient(Long id) {
        ingredientRepository.deleteById(id);
    }
    
    public List<Ingredient> getIngredientsByCategory(String category) {
        return ingredientRepository.findByCategory(category);
    }
    
    public List<Ingredient> searchIngredients(String name) {
        return ingredientRepository.findByNameContainingIgnoreCase(name);
    }
}
