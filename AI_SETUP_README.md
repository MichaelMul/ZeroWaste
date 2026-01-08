# AI Setup Guide

Concise steps to run the TypeScript frontend, Spring Boot backend, and optional Python model service.

## Prerequisites
- Java 17+
- Maven
- Node.js and npm
- Python 3.9+

## Frontend (TypeScript)
```bash
cd recipe
npm install
npm run build   # compile once
npm run watch   # optional: rebuild on change
```
Output file: `src/main/resources/static/js/app.js`.

## Backend (Spring Boot)
```bash
./mvnw clean package   # mvnw.cmd on Windows
./mvnw spring-boot:run
```
Serves http://localhost:8080.

## AI Key (OpenAI fallback)
Add to `src/main/resources/application.properties`:
```
ai.api.key=sk-your-api-key
ai.api.url=https://api.openai.com/v1/chat/completions
ai.api.model=gpt-3.5-turbo
```
If no key is set, the backend returns a simple built-in recipe.

## Dataset (RecipeNLG)
- Download: `py -3 download_dataset.py`
- File: `data/RecipeNLG_dataset.csv`

## Python model service (optional)
```bash
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
python python_api_service.py
```
Runs on http://localhost:5001. Set `ai.python.api.url` in `application.properties` if you want Spring Boot to call it.

## Training notebook
Open `recipe_model_training.ipynb` and run the cells to preprocess RecipeNLG, train, and save artifacts under `models/` and `data/`.

## Layout
```
recipe/
├── src/main/typescript             # app.ts, types.ts
├── src/main/resources/static/js    # built JS
├── src/main/resources/templates    # HTML
├── src/main/java/com/recipe        # Spring Boot
├── python_api_service.py           # Flask API
├── recipe_model_training.ipynb     # training notebook
└── data                            # datasets (gitignored)
```

## Run everything together
1) Start Flask (optional): `python python_api_service.py`
2) Start Spring Boot: `./mvnw spring-boot:run`
3) Start TS watch (optional): `npm run watch`
4) Use the app at http://localhost:8080
- ✅ Custom trained AI model
- ✅ Offline recipe generation
- ✅ No API key costs
- ✅ Kaggle dataset training
- ✅ Python Flask API
- ✅ TensorFlow model deployment

## Development

### TypeScript Development:
```bash
# Compile once
npm run build

# Auto-compile on file changes
npm run watch
```

### Hot Reload:
Spring Boot DevTools is enabled - code changes will auto-reload.

## Troubleshooting

### TypeScript not compiling:
```bash
npm install
npx tsc --version
npm run build
```

### Python API not starting:
```bash
# Check if models exist
ls models/
# Should see: recipe_generator_model.h5

# Check Python dependencies
pip install -r requirements.txt
```

### Model not trained:
Run the Jupyter notebook completely before starting the Python API.

## Next Steps

1. Download a real Kaggle dataset (sample data is limited)
2. Train the model on thousands of recipes
3. Fine-tune model hyperparameters
4. Add more features (cuisine type, dietary restrictions)
5. Deploy to production (Docker, Cloud)

## License

MIT
