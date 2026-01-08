"""
Data loader for RecipeNLG dataset

Download from: https://www.kaggle.com/datasets/paultimothymooney/recipenlg
"""

import pandas as pd
import numpy as np
from pathlib import Path

def load_recipenlg_dataset(csv_path='data/RecipeNLG_dataset.csv', sample_size=None):
    """
    Load RecipeNLG dataset.
    
    Args:
        csv_path: Path to RecipeNLG_dataset.csv
        sample_size: Number of recipes to load (None = all 2.2M)
        
    Returns:
        pandas DataFrame with recipes
    """
    print(f"Loading RecipeNLG dataset from {csv_path}...")
    
    # For large dataset, specify dtypes to optimize memory
    dtypes = {
        'title': 'str',
        'ingredients': 'str',
        'directions': 'str'
    }
    
    try:
        # Load dataset (note: large file, 2.2M rows)
        df = pd.read_csv(csv_path, nrows=sample_size, dtype=dtypes)
        print(f"✓ Loaded {len(df)} recipes")
        print(f"  Columns: {list(df.columns)}")
        return df
        
    except FileNotFoundError:
        print(f"❌ File not found: {csv_path}")
        print("\nTo download RecipeNLG:")
        print("1. Go to: https://www.kaggle.com/datasets/paultimothymooney/recipenlg")
        print("2. Click 'Download' button")
        print("3. Extract to: data/RecipeNLG_dataset.csv")
        return None

def preprocess_recipes(df):
    """
    Preprocess RecipeNLG data for model training.
    
    RecipeNLG format:
    - title: Recipe name
    - ingredients: JSON string of ingredient list
    - directions: List of cooking steps
    """
    import json
    
    print("Preprocessing RecipeNLG data...")
    
    # Clean data
    df = df.dropna(subset=['title', 'ingredients', 'directions'])
    
    # Parse ingredients (JSON format in RecipeNLG)
    def parse_ingredients(ing_json):
        try:
            ing_list = json.loads(ing_json)
            return [ing.lower().strip() for ing in ing_list if ing]
        except:
            return []
    
    df['ingredients_list'] = df['ingredients'].apply(parse_ingredients)
    
    # Filter out recipes with no ingredients
    df = df[df['ingredients_list'].apply(len) > 0]
    
    # Join direction steps
    def parse_directions(dirs_json):
        try:
            dirs_list = json.loads(dirs_json)
            return ' '.join([str(d).strip() for d in dirs_list if d])
        except:
            return ''
    
    df['instructions'] = df['directions'].apply(parse_directions)
    
    # Filter out recipes with no instructions
    df = df[df['instructions'].apply(len) > 0]
    
    print(f"✓ Cleaned data: {len(df)} recipes remaining")
    
    return df[['title', 'ingredients_list', 'instructions']]

# Example usage
if __name__ == "__main__":
    # Load small sample first (1000 recipes for testing)
    df = load_recipenlg_dataset('data/RecipeNLG_dataset.csv', sample_size=1000)
    
    if df is not None:
        df_clean = preprocess_recipes(df)
        
        print("\nSample recipe:")
        print(df_clean.iloc[0])
        
        print("\nStatistics:")
        print(f"  Total recipes: {len(df_clean)}")
        print(f"  Avg ingredients per recipe: {df_clean['ingredients_list'].apply(len).mean():.1f}")
        print(f"  Avg instruction length: {df_clean['instructions'].apply(len).mean():.0f} chars")
