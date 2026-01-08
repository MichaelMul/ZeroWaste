# SETUP INSTRUCTIONS FOR KAGGLE API

## Step 1: Get Kaggle API Token

1. Go to https://www.kaggle.com/settings/account
2. Scroll down to "API" section
3. Click "Create New API Token" button
4. A file `kaggle.json` will download automatically

## Step 2: Place API Token in Correct Location

### Windows:
Copy kaggle.json to:
```
C:\Users\<YourUsername>\.kaggle\kaggle.json
```

The file should look like:
```json
{"username":"your_username","key":"your_api_key"}
```

## Step 3: Download the Dataset

Run this script:
```bash
python download_dataset.py
```

It will:
- Install Kaggle CLI if needed
- Download RecipeNLG (2.3 GB - takes 10-30 minutes)
- Extract automatically
- Place in: data/RecipeNLG_dataset.csv

## Alternative: Manual Download

If script doesn't work:
1. Download from: https://www.kaggle.com/datasets/paultimothymooney/recipenlg
2. Click "Download" button
3. Extract to: recipe/data/
4. Rename file to: RecipeNLG_dataset.csv
