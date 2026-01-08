// API Base URL
const API_BASE = "/api";
// State
const state = {
    selectedType: "FOOD",
    selectedIngredients: new Set(),
    currentFilter: "ALL"
};
// Initialize app
document.addEventListener("DOMContentLoaded", () => {
    loadIngredients();
    loadRecipes();
    initializeEnterKeyListeners();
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
    const tabElement = document.getElementById(tabName + "-tab");
    if (tabElement) {
        tabElement.classList.add("active");
    }
    // Add active class to the button for this tab
    const tabButton = document.querySelector(`[onclick*="${tabName}"]`);
    if (tabButton) {
        tabButton.classList.add("active");
    }
    // Reload data based on tab
    if (tabName === "inventory") {
        loadIngredients();
    }
    else if (tabName === "generate") {
        loadAvailableIngredients();
    }
    else if (tabName === "recipes") {
        loadRecipes();
    }
}
// Ingredient Management
async function loadIngredients() {
    try {
        const response = await fetch(`${API_BASE}/ingredients`);
        const ingredients = await response.json();
        displayIngredients(ingredients);
    }
    catch (error) {
        console.error("Error loading ingredients:", error);
        showError("Failed to load ingredients");
    }
}
function displayIngredients(ingredients) {
    const container = document.getElementById("ingredients-list");
    if (!container)
        return;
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
        .map((ingredient) => `
        <div class="ingredient-item">
          <div class="ingredient-info">
            <div class="ingredient-name">${ingredient.name}</div>
            <div class="ingredient-details">
              ${ingredient.quantity} ${ingredient.unit || ""}
            </div>
            <span class="ingredient-category">${ingredient.category || "other"}</span>
          </div>
          <button class="delete-btn" onclick="deleteIngredient(${ingredient.id})">🗑️</button>
        </div>
      `)
        .join("");
}
async function addIngredient() {
    const nameInput = document.getElementById("ingredient-name");
    const quantityInput = document.getElementById("ingredient-quantity");
    const unitInput = document.getElementById("ingredient-unit");
    const categoryInput = document.getElementById("ingredient-category");
    const name = nameInput?.value.trim() || "";
    const quantity = quantityInput?.value.trim() || "";
    const unit = unitInput?.value.trim() || "";
    const category = categoryInput?.value || "";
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
            if (nameInput)
                nameInput.value = "";
            if (quantityInput)
                quantityInput.value = "";
            if (unitInput)
                unitInput.value = "";
            if (categoryInput)
                categoryInput.value = "";
            // Reload list
            loadIngredients();
        }
        else {
            throw new Error("Failed to add ingredient");
        }
    }
    catch (error) {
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
        }
        else {
            throw new Error("Failed to delete ingredient");
        }
    }
    catch (error) {
        console.error("Error deleting ingredient:", error);
        showError("Failed to delete ingredient");
    }
}
// Recipe Generation
function selectType(type) {
    state.selectedType = type;
    document.querySelectorAll(".type-btn").forEach((btn) => {
        btn.classList.remove("active");
    });
    const typeBtn = document.querySelector(`.type-btn[data-type="${type}"]`);
    typeBtn?.classList.add("active");
}
async function loadAvailableIngredients() {
    try {
        const response = await fetch(`${API_BASE}/ingredients`);
        const ingredients = await response.json();
        displayAvailableIngredients(ingredients);
    }
    catch (error) {
        console.error("Error loading ingredients:", error);
    }
}
function displayAvailableIngredients(ingredients) {
    const container = document.getElementById("available-ingredients");
    if (!container)
        return;
    if (ingredients.length === 0) {
        container.innerHTML = `
      <div class="empty-state">
        <p>No ingredients available. Add some in the Inventory tab first!</p>
      </div>
    `;
        return;
    }
    container.innerHTML = ingredients
        .map((ingredient) => `
        <div class="ingredient-chip" onclick="toggleIngredient('${ingredient.name}', ${ingredient.id})">
          ${ingredient.name}
        </div>
      `)
        .join("");
}
function toggleIngredient(name, id) {
    const chip = event.target;
    if (state.selectedIngredients.has(name)) {
        state.selectedIngredients.delete(name);
        chip.classList.remove("selected");
    }
    else {
        state.selectedIngredients.add(name);
        chip.classList.add("selected");
    }
}
async function generateRecipe() {
    if (state.selectedIngredients.size === 0) {
        alert("Please select at least one ingredient");
        return;
    }
    const preferencesInput = document.getElementById("recipe-preferences");
    const preferences = preferencesInput?.value.trim() || null;
    const request = {
        ingredients: Array.from(state.selectedIngredients),
        type: state.selectedType,
        preferences,
    };
    // Show loading
    const loadingEl = document.getElementById("loading");
    const generatedEl = document.getElementById("generated-recipe");
    if (loadingEl)
        loadingEl.style.display = "block";
    if (generatedEl)
        generatedEl.style.display = "none";
    try {
        const response = await fetch(`${API_BASE}/recipes/generate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(request),
        });
        if (response.ok) {
            const recipe = await response.json();
            displayGeneratedRecipe(recipe);
        }
        else {
            throw new Error("Failed to generate recipe");
        }
    }
    catch (error) {
        console.error("Error generating recipe:", error);
        showError("Failed to generate recipe. Please check your API key configuration.");
    }
    finally {
        if (loadingEl)
            loadingEl.style.display = "none";
    }
}
function displayGeneratedRecipe(recipe) {
    const container = document.getElementById("generated-recipe");
    if (!container)
        return;
    container.innerHTML = `
    <div class="recipe-header">
      <h2 class="recipe-title">${recipe.name}</h2>
      <div class="recipe-meta">
        <div class="meta-item">⏱️ ${recipe.preparationTime || "N/A"}</div>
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
        if (state.currentFilter !== "ALL") {
            url = `${API_BASE}/recipes/type/${state.currentFilter}`;
        }
        const response = await fetch(url);
        const recipes = await response.json();
        displayRecipes(recipes);
    }
    catch (error) {
        console.error("Error loading recipes:", error);
        showError("Failed to load recipes");
    }
}
function displayRecipes(recipes) {
    const container = document.getElementById("recipes-list");
    if (!container)
        return;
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
        .map((recipe) => `
        <div class="recipe-card" onclick="showRecipeDetail(${recipe.id})">
          <div class="recipe-card-header">
            <div class="recipe-card-title">${recipe.name}</div>
            <span class="recipe-type-badge">🍽️ Food</span>
          </div>
          <div class="recipe-card-meta">
            <span>⏱️ ${recipe.preparationTime || "N/A"}</span>
            <span>📊 ${recipe.difficulty || "N/A"}</span>
          </div>
        </div>
      `)
        .join("");
}
function filterRecipes(type) {
    state.currentFilter = type;
    document.querySelectorAll(".filter-btn").forEach((btn) => {
        btn.classList.remove("active");
    });
    const target = event?.target;
    target?.classList.add("active");
    loadRecipes();
}
async function showRecipeDetail(id) {
    try {
        const response = await fetch(`${API_BASE}/recipes/${id}`);
        const recipe = await response.json();
        const modal = document.getElementById("recipe-modal");
        const detailContainer = document.getElementById("recipe-detail");
        if (!detailContainer)
            return;
        detailContainer.innerHTML = `
      <div class="recipe-header">
        <h2 class="recipe-title">${recipe.name}</h2>
        <div class="recipe-meta">
          <div class="meta-item">🍽️ Food</div>
          <div class="meta-item">⏱️ ${recipe.preparationTime || "N/A"}</div>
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
      
      <button class="glass-btn" style="background: rgba(248, 113, 113, 0.3); margin-top: 1rem;" 
              onclick="deleteRecipe(${recipe.id})">
        Delete Recipe
      </button>
    `;
        modal?.classList.add("active");
    }
    catch (error) {
        console.error("Error loading recipe detail:", error);
        showError("Failed to load recipe details");
    }
}
function closeModal(event) {
    const modal = document.getElementById("recipe-modal");
    if (!event || event.target === modal) {
        modal?.classList.remove("active");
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
        }
        else {
            throw new Error("Failed to delete recipe");
        }
    }
    catch (error) {
        console.error("Error deleting recipe:", error);
        showError("Failed to delete recipe");
    }
}
// Utility Functions
function showError(message) {
    alert(message);
}
// Initialize Enter key listeners
function initializeEnterKeyListeners() {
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
}
// Make functions globally available
window.showTab = showTab;
window.addIngredient = addIngredient;
window.deleteIngredient = deleteIngredient;
window.selectType = selectType;
window.toggleIngredient = toggleIngredient;
window.generateRecipe = generateRecipe;
window.filterRecipes = filterRecipes;
window.showRecipeDetail = showRecipeDetail;
window.closeModal = closeModal;
window.deleteRecipe = deleteRecipe;
window.showTab = showTab;
window.addIngredient = addIngredient;
//# sourceMappingURL=app.js.map