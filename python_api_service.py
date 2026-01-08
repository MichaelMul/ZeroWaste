"""
Flask API that serves the trained recipe model.
Run with: python python_api_service.py
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
import pickle
import json
from pathlib import Path
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Enable CORS for Spring Boot integration

# Load model and artifacts on startup
MODEL_PATH = Path("models/recipe_generator_model.h5")
INGREDIENT_ENCODER_PATH = Path("data/ingredient_encoder.pkl")
TOKENIZER_PATH = Path("data/recipe_tokenizer.pkl")
CONFIG_PATH = Path("models/model_config.json")

# Global variables for model and preprocessing
model = None
ingredient_encoder = None
tokenizer = None
config = None

def load_model_artifacts():
    """Load the trained model and preprocessing artifacts."""
    global model, ingredient_encoder, tokenizer, config
    
    try:
        logger.info("Loading model files")
        
        # Load model
        if MODEL_PATH.exists():
            model = tf.keras.models.load_model(str(MODEL_PATH))
            logger.info("Model loaded")
        else:
            logger.warning(f"Model missing: {MODEL_PATH}")
        
        # Load ingredient encoder
        if INGREDIENT_ENCODER_PATH.exists():
            with open(INGREDIENT_ENCODER_PATH, 'rb') as f:
                ingredient_encoder = pickle.load(f)
            logger.info("Ingredient encoder loaded")
        else:
            logger.warning(f"Ingredient encoder missing: {INGREDIENT_ENCODER_PATH}")
        
        # Load tokenizer
        if TOKENIZER_PATH.exists():
            with open(TOKENIZER_PATH, 'rb') as f:
                tokenizer = pickle.load(f)
            logger.info("Tokenizer loaded")
        else:
            logger.warning(f"Tokenizer missing: {TOKENIZER_PATH}")
        
        # Load config
        if CONFIG_PATH.exists():
            with open(CONFIG_PATH, 'r') as f:
                config = json.load(f)
            logger.info("Config loaded")
        else:
            logger.warning(f"Config missing: {CONFIG_PATH}")
        
        logger.info("Artifact load complete")
        
    except Exception as e:
        logger.error(f"Error loading model artifacts: {e}")
        raise

def generate_recipe_from_ingredients(ingredients_list, preferences=None):
    """Generate a recipe dict from ingredients."""
    if not all([model, ingredient_encoder, tokenizer, config]):
        return {
            "error": "Model not properly loaded",
            "fallback": True
        }
    
    try:
        # Encode ingredients
        ingredient_vector = ingredient_encoder.transform([ingredients_list])
        
        # Generate recipe sequence
        predicted_sequence = model.predict(ingredient_vector, verbose=0)
        
        # Decode sequence to text
        predicted_indices = np.argmax(predicted_sequence[0], axis=-1)
        
        # Convert indices to words
        index_to_word = {v: k for k, v in tokenizer.word_index.items()}
        generated_words = [index_to_word.get(idx, '') for idx in predicted_indices if idx > 0]
        
        # Join words into text
        recipe_text = ' '.join(generated_words).strip()
        
        # Simple split; adjust if your training output changes
        recipe_parts = recipe_text.split('.', 1)
        recipe_name = recipe_parts[0].strip() if len(recipe_parts) > 0 else "Generated Recipe"
        instructions = recipe_parts[1].strip() if len(recipe_parts) > 1 else recipe_text
        
        return {
            "name": recipe_name,
            "ingredients": ", ".join(ingredients_list),
            "instructions": instructions,
            "preparationTime": "30 minutes",  # Could be estimated by model
            "servingSize": "2-4 servings",
            "difficulty": "Medium",
            "ai_generated": True
        }
        
    except Exception as e:
        logger.error(f"Error generating recipe: {e}")
        return {
            "error": str(e),
            "fallback": True
        }

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    model_loaded = model is not None
    return jsonify({
        "status": "healthy" if model_loaded else "degraded",
        "model_loaded": model_loaded,
        "service": "AI Recipe Generator"
    })

@app.route('/api/generate-recipe', methods=['POST'])
def generate_recipe_endpoint():
    """Generate a recipe from the posted ingredients list."""
    try:
        data = request.get_json()
        
        if not data or 'ingredients' not in data:
            return jsonify({"error": "Missing ingredients field"}), 400
        
        ingredients = data.get('ingredients', [])
        preferences = data.get('preferences')
        
        if not ingredients:
            return jsonify({"error": "Ingredients list cannot be empty"}), 400
        
        logger.info(f"Ingredients: {ingredients}")
        
        # Generate recipe
        recipe = generate_recipe_from_ingredients(ingredients, preferences)
        
        return jsonify(recipe), 200
        
    except Exception as e:
        logger.error(f"Error in generate_recipe_endpoint: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/model-info', methods=['GET'])
def model_info():
    """Get information about the loaded model."""
    return jsonify({
        "model_loaded": model is not None,
        "config": config,
        "num_ingredients": len(ingredient_encoder.classes_) if ingredient_encoder else 0
    })

if __name__ == '__main__':
    # Load model artifacts on startup
    load_model_artifacts()
    
    # Run Flask app
    port = 5001  # Different from Spring Boot (usually 8080)
    logger.info(f"Starting Flask API server on port {port}")
    app.run(host='0.0.0.0', port=port, debug=True)
