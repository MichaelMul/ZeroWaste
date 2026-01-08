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
        
        # Generate recipe sequence with temperature for diversity
        predicted_sequence = model.predict(ingredient_vector, verbose=0)
        
        # Use temperature sampling to reduce repetition
        temperature = 0.7  # Higher = more diverse, lower = more repetitive
        scaled_preds = predicted_sequence[0] / temperature
        
        # Sample with top-k to avoid low-probability tokens
        def top_k_sample(logits, k=10):
            """Sample from top-k logits."""
            top_k_indices = np.argsort(logits)[-k:]
            top_k_logits = logits[top_k_indices]
            
            # Softmax
            exp_logits = np.exp(top_k_logits - np.max(top_k_logits))
            probs = exp_logits / np.sum(exp_logits)
            
            # Sample
            sampled_idx = np.random.choice(top_k_indices, p=probs)
            return sampled_idx
        
        # Decode sequence with better sampling
        generated_words = []
        seen_words = {}
        max_repetitions = 2  # Prevent repeating same word more than 2x
        
        for logits in scaled_preds:
            # Use argmax for quality, but add some randomness
            if np.random.random() < 0.3:
                idx = top_k_sample(logits, k=5)
            else:
                idx = np.argmax(logits)
            
            if idx > 0:
                index_to_word = {v: k for k, v in tokenizer.word_index.items()}
                word = index_to_word.get(idx, '')
                
                # Limit repetition
                seen_words[word] = seen_words.get(word, 0) + 1
                if seen_words[word] <= max_repetitions:
                    generated_words.append(word)
        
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
