// Type Definitions for Recipe Generator

export interface Ingredient {
  id?: number;
  name: string;
  quantity: string;
  unit?: string;
  category?: string;
}

export interface Recipe {
  id?: number;
  name: string;
  ingredients: string;
  instructions: string;
  preparationTime?: string;
  servingSize?: string;
  difficulty?: string;
  type: RecipeType;
}

export interface RecipeRequest {
  ingredients: string[];
  type: RecipeType;
  preferences?: string | null;
}

export type RecipeType = "FOOD" | "DRINK";
export type FilterType = "ALL" | RecipeType;

export interface AppState {
  selectedType: RecipeType;
  selectedIngredients: Set<string>;
  currentFilter: FilterType;
}
