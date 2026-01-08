"""
Download RecipeNLG dataset from Kaggle

Before running:
1. Create Kaggle account at https://www.kaggle.com/settings/account
2. Go to API section and click "Create New API Token"
3. This downloads kaggle.json
4. Run this script to download the dataset automatically
"""

import os
import json
import subprocess
from pathlib import Path
import sys

def setup_kaggle_credentials():
    """Setup Kaggle API credentials."""
    kaggle_dir = Path.home() / '.kaggle'
    kaggle_json = kaggle_dir / 'kaggle.json'
    
    print("🔐 Setting up Kaggle credentials...\n")
    
    if kaggle_json.exists():
        print(f"✓ Found existing credentials at {kaggle_json}")
        return True
    
    print("❌ Kaggle credentials not found!")
    print("\nTo get credentials:")
    print("1. Go to: https://www.kaggle.com/settings/account")
    print("2. Scroll to 'API' section")
    print("3. Click 'Create New API Token'")
    print("4. This downloads kaggle.json")
    print("\nThen:")
    print(f"5. Move kaggle.json to: {kaggle_dir}/")
    print("6. Run this script again\n")
    
    return False

def install_kaggle():
    """Install kaggle CLI."""
    print("📦 Installing Kaggle CLI...\n")
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "kaggle", "-q"])
        print("✓ Kaggle CLI installed\n")
        return True
    except subprocess.CalledProcessError:
        print("❌ Failed to install Kaggle CLI")
        print("Try manually: pip install kaggle")
        return False

def download_recipenlg():
    """Download RecipeNLG dataset."""
    data_dir = Path("data")
    data_dir.mkdir(exist_ok=True)
    
    dataset_name = "paultimothymooney/recipenlg"
    
    print(f"📥 Downloading RecipeNLG dataset...\n")
    print(f"   This is a 2.3 GB file - may take 10-30 minutes\n")
    
    try:
        # Download dataset
        subprocess.run(
            ["kaggle", "datasets", "download", "-d", dataset_name, "-p", str(data_dir)],
            check=True
        )
        print(f"\n✓ Download complete!")
        
        # Extract if zip exists
        zip_file = data_dir / "recipenlg.zip"
        if zip_file.exists():
            print(f"📦 Extracting dataset...\n")
            subprocess.run(["python", "-m", "zipfile", "-e", str(zip_file), str(data_dir)], check=True)
            zip_file.unlink()  # Delete zip after extraction
            print(f"✓ Extracted successfully!")
        
        # Verify CSV exists
        csv_file = data_dir / "RecipeNLG_dataset.csv"
        if csv_file.exists():
            size_gb = csv_file.stat().st_size / (1024**3)
            print(f"\n✓ Dataset ready: RecipeNLG_dataset.csv ({size_gb:.2f} GB)")
            return True
        else:
            print(f"⚠️  CSV file not found in {data_dir}")
            return False
            
    except subprocess.CalledProcessError as e:
        print(f"❌ Download failed: {e}")
        return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def main():
    print("="*60)
    print("RecipeNLG Dataset Downloader")
    print("="*60 + "\n")
    
    # Check credentials
    if not setup_kaggle_credentials():
        return False
    
    # Install kaggle
    if not install_kaggle():
        return False
    
    # Download dataset
    if download_recipenlg():
        print("\n" + "="*60)
        print("✓ Ready to train your model!")
        print("="*60)
        print("\nNext steps:")
        print("1. Open: recipe_model_training.ipynb")
        print("2. Run all cells to train the model")
        print("3. Model will be saved to: models/recipe_generator_model.h5")
        return True
    else:
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
