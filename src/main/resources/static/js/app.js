// API Base URL
const API_BASE = "/api";

// State
let selectedType = "FOOD";
let selectedIngredients = new Set();
let currentFilter = "ALL";

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
  loadIngredients();
  loadRecipes();
});

// Tab Navigation
function showTab(tabName) {
  // Hide all tabs
  document.querySelectorAll(".tab-content").forEach((tab) => {
    tab.classList.remove("active");
  });

  // Remove active class from all buttons
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.remove("active");
  });

  // Show selected tab
  document.getElementById(tabName + "-tab").classList.add("active");

  // Add active class to clicked button
  event.target.closest(".tab-btn").classList.add("active");

  // Reload data based on tab
  if (tabName === "inventory") {
    loadIngredients();
  } else if (tabName === "generate") {
    loadAvailableIngredients();
  } else if (tabName === "recipes") {
    loadRecipes();
  }
}

// Ingredient Management
async function loadIngredients() {
  try {
    const response = await fetch(`${API_BASE}/ingredients`);
    const ingredients = await response.json();
    displayIngredients(ingredients);
  } catch (error) {
    console.error("Error loading ingredients:", error);
    showError("Failed to load ingredients");
  }
}

function displayIngredients(ingredients) {
  const container = document.getElementById("ingredients-list");

  if (ingredients.length === 0) {
    container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📦</div>
                <p>No ingredients yet. Add your first ingredient!</p>
            </div>
        `;
    return;
  }

  container.innerHTML = ingredients
    .map(
      (ingredient) => `
        <div class="ingredient-item">
            <div class="ingredient-info">
                <div class="ingredient-name">${ingredient.name}</div>
                <div class="ingredient-details">
                    ${ingredient.quantity} ${ingredient.unit || ""}
                </div>
                <span class="ingredient-category">${
                  ingredient.category || "other"
                }</span>
            </div>
            <button class="delete-btn" onclick="deleteIngredient(${
              ingredient.id
            })">🗑️</button>
        </div>
    `
    )
    .join("");
}

async function addIngredient() {
  const name = document.getElementById("ingredient-name").value.trim();
  const quantity = document.getElementById("ingredient-quantity").value.trim();
  const unit = document.getElementById("ingredient-unit").value.trim();
  const category = document.getElementById("ingredient-category").value;

  if (!name) {
    alert("Please enter ingredient name");
    return;
  }

  const ingredient = { name, quantity, unit, category };

  try {
    const response = await fetch(`${API_BASE}/ingredients`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ingredient),
    });

    if (response.ok) {
      // Clear form
      document.getElementById("ingredient-name").value = "";
      document.getElementById("ingredient-quantity").value = "";
      document.getElementById("ingredient-unit").value = "";
      document.getElementById("ingredient-category").value = "";

      // Reload list
      loadIngredients();
    } else {
      throw new Error("Failed to add ingredient");
    }
  } catch (error) {
    console.error("Error adding ingredient:", error);
    showError("Failed to add ingredient");
  }
}

async function deleteIngredient(id) {
  if (!confirm("Are you sure you want to delete this ingredient?")) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/ingredients/${id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      loadIngredients();
    } else {
      throw new Error("Failed to delete ingredient");
    }
  } catch (error) {
    console.error("Error deleting ingredient:", error);
    showError("Failed to delete ingredient");
  }
}

// Recipe Generation
function selectType(type) {
  selectedType = type;

  document.querySelectorAll(".type-btn").forEach((btn) => {
    btn.classList.remove("active");
  });

  document
    .querySelector(`.type-btn[data-type="${type}"]`)
    .classList.add("active");
}

async function loadAvailableIngredients() {
  try {
    const response = await fetch(`${API_BASE}/ingredients`);
    const ingredients = await response.json();
    displayAvailableIngredients(ingredients);
  } catch (error) {
    console.error("Error loading ingredients:", error);
  }
}

function displayAvailableIngredients(ingredients) {
  const container = document.getElementById("available-ingredients");

  if (ingredients.length === 0) {
    container.innerHTML = `
            <div class="empty-state">
                <p>No ingredients available. Add some in the Inventory tab first!</p>
            </div>
        `;
    return;
  }

  container.innerHTML = ingredients
    .map(
      (ingredient) => `
        <div class="ingredient-chip" onclick="toggleIngredient('${ingredient.name}', ${ingredient.id})">
            ${ingredient.name}
        </div>
    `
    )
    .join("");
}

function toggleIngredient(name, id) {
  const chip = event.target;

  if (selectedIngredients.has(name)) {
    selectedIngredients.delete(name);
    chip.classList.remove("selected");
  } else {
    selectedIngredients.add(name);
    chip.classList.add("selected");
  }
}

async function generateRecipe() {
  if (selectedIngredients.size === 0) {
    alert("Please select at least one ingredient");
    return;
  }

  const preferences = document
    .getElementById("recipe-preferences")
    .value.trim();

  const request = {
    ingredients: Array.from(selectedIngredients),
    type: selectedType,
    preferences: preferences || null,
  };

  // Show loading
  document.getElementById("loading").style.display = "block";
  document.getElementById("generated-recipe").style.display = "none";

  try {
    const response = await fetch(`${API_BASE}/recipes/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });

    if (response.ok) {
      const recipe = await response.json();
      displayGeneratedRecipe(recipe);
    } else {
      throw new Error("Failed to generate recipe");
    }
  } catch (error) {
    console.error("Error generating recipe:", error);
    showError(
      "Failed to generate recipe. Please check your API key configuration."
    );
  } finally {
    document.getElementById("loading").style.display = "none";
  }
}

function displayGeneratedRecipe(recipe) {
  const container = document.getElementById("generated-recipe");

  container.innerHTML = `
        <div class="recipe-header">
            <h2 class="recipe-title">${recipe.name}</h2>
            <div class="recipe-meta">
                <div class="meta-item">⏱️ ${
                  recipe.preparationTime || "N/A"
                }</div>
                <div class="meta-item">🍽️ ${recipe.servingSize || "N/A"}</div>
                <div class="meta-item">📊 ${recipe.difficulty || "N/A"}</div>
            </div>
        </div>
        
        <div class="recipe-section">
            <h3>🥘 Ingredients</h3>
            <p>${recipe.ingredients}</p>
        </div>
        
        <div class="recipe-section">
            <h3>👨‍🍳 Instructions</h3>
            <p>${recipe.instructions}</p>
        </div>
    `;

  container.style.display = "block";

  // Scroll to recipe
  container.scrollIntoView({ behavior: "smooth", block: "start" });
}

// My Recipes
async function loadRecipes() {
  try {
    let url = `${API_BASE}/recipes`;
    if (currentFilter !== "ALL") {
      url = `${API_BASE}/recipes/type/${currentFilter}`;
    }

    const response = await fetch(url);
    const recipes = await response.json();
    displayRecipes(recipes);
  } catch (error) {
    console.error("Error loading recipes:", error);
    showError("Failed to load recipes");
  }
}

function displayRecipes(recipes) {
  const container = document.getElementById("recipes-list");

  if (recipes.length === 0) {
    container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📖</div>
                <p>No recipes yet. Generate your first recipe!</p>
            </div>
        `;
    return;
  }

  container.innerHTML = recipes
    .map(
      (recipe) => `
        <div class="recipe-card" onclick="showRecipeDetail(${recipe.id})">
            <div class="recipe-card-header">
                <div class="recipe-card-title">${recipe.name}</div>
                <span class="recipe-type-badge">${
                  recipe.type === "FOOD" ? "🍽️ Food" : "🍹 Drink"
                }</span>
            </div>
            <div class="recipe-card-meta">
                <span>⏱️ ${recipe.preparationTime || "N/A"}</span>
                <span>📊 ${recipe.difficulty || "N/A"}</span>
            </div>
        </div>
    `
    )
    .join("");
}

function filterRecipes(type) {
  currentFilter = type;

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.classList.remove("active");
  });

  event.target.classList.add("active");

  loadRecipes();
}

async function showRecipeDetail(id) {
  try {
    const response = await fetch(`${API_BASE}/recipes/${id}`);
    const recipe = await response.json();

    const modal = document.getElementById("recipe-modal");
    const detailContainer = document.getElementById("recipe-detail");

    detailContainer.innerHTML = `
            <div class="recipe-header">
                <h2 class="recipe-title">${recipe.name}</h2>
                <div class="recipe-meta">
                    <div class="meta-item">${
                      recipe.type === "FOOD" ? "🍽️ Food" : "🍹 Drink"
                    }</div>
                    <div class="meta-item">⏱️ ${
                      recipe.preparationTime || "N/A"
                    }</div>
                    <div class="meta-item">🍽️ ${
                      recipe.servingSize || "N/A"
                    }</div>
                    <div class="meta-item">📊 ${
                      recipe.difficulty || "N/A"
                    }</div>
                </div>
            </div>
            
            <div class="recipe-section">
                <h3>🥘 Ingredients</h3>
                <p>${recipe.ingredients}</p>
            </div>
            
            <div class="recipe-section">
                <h3>👨‍🍳 Instructions</h3>
                <p>${recipe.instructions}</p>
            </div>
            
            <button class="glass-btn" style="background: rgba(248, 113, 113, 0.3); margin-top: 1rem;" 
                    onclick="deleteRecipe(${recipe.id})">
                Delete Recipe
            </button>
        `;

    modal.classList.add("active");
  } catch (error) {
    console.error("Error loading recipe detail:", error);
    showError("Failed to load recipe details");
  }
}

function closeModal(event) {
  const modal = document.getElementById("recipe-modal");

  if (!event || event.target === modal) {
    modal.classList.remove("active");
  }
}

async function deleteRecipe(id) {
  if (!confirm("Are you sure you want to delete this recipe?")) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/recipes/${id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      closeModal();
      loadRecipes();
    } else {
      throw new Error("Failed to delete recipe");
    }
  } catch (error) {
    console.error("Error deleting recipe:", error);
    showError("Failed to delete recipe");
  }
}

// Utility Functions
function showError(message) {
  alert(message);
}

// Allow Enter key to add ingredients
document.addEventListener("DOMContentLoaded", () => {
  const inputs = ["ingredient-name", "ingredient-quantity", "ingredient-unit"];
  inputs.forEach((id) => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
          addIngredient();
        }
      });
    }
  });
});
