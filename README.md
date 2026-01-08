# AI Recipe Generator

A web app that generates food recipes from ingredients using a custom-trained TensorFlow model on 2M+ recipes from RecipeNLG. Built with Spring Boot backend, TypeScript frontend, and Flask API for model inference.

## Tech Stack

- **Backend:** Spring Boot 3.2, Java 17+
- **Frontend:** TypeScript, vanilla JS, glassmorphism UI
- **AI/ML:** Python 3.11, TensorFlow 2.15, Flask
- **Database:** H2 (in-memory)
- **Dataset:** RecipeNLG (2.2M recipes)

## Features

- Ingredient inventory management
- Food-only recipe generation (trained on real recipes)
- Custom AI model (TensorFlow LSTM)
- Optional dietary preferences
- Recipe history with delete
- Responsive glass UI

## Prerequisites

- Java 17+ (set `JAVA_HOME`)
- Maven 3.6+
- Node.js & npm
- Python 3.11 (for model training/API)
- ~3 GB disk space (for RecipeNLG dataset)

## Quick Start

### 1. Clone and Install

```bash
git clone https://github.com/MichaelMul/ZeroWaste.git
cd ZeroWaste
```

### 2. Set JAVA_HOME (Windows)

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25"  # adjust path
```

### 3. Build Frontend (TypeScript)

```bash
npm install
npm run build
```

### 4. Run Spring Boot Backend

```bash
# Windows
mvnw.cmd spring-boot:run

# Linux/macOS
./mvnw spring-boot:run
```

Open http://localhost:8080

### 5. Optional: Train Custom Model

**Download RecipeNLG dataset:**
```bash
py -3.11 -m venv .venv
.venv\Scripts\activate  # Windows: .venv\Scripts\activate
pip install kaggle
py -3 download_dataset.py
```

**Train model (Jupyter):**
```bash
pip install -r requirements.txt
jupyter notebook recipe_model_training.ipynb
```

Run all cells (takes 10-30 min for 10k recipes). Model saves to `models/recipe_generator_model.h5`.

**Start Python API:**
```bash
python python_api_service.py  # runs on port 5001
```

**Point Spring Boot to Python API** (in `application.properties`):
```properties
ai.python.api.url=http://localhost:5001/api/generate-recipe
```

Restart Spring Boot. Recipes will now use your trained model!

## Configuration

### Database (H2 Console)

- URL: http://localhost:8080/h2-console
- JDBC URL: `jdbc:h2:mem:recipedb`
- User: `sa`
- Password: (blank)

### AI Fallback (OpenAI)

If you skip model training, set an OpenAI key in `application.properties`:
```properties
ai.api.key=sk-your-openai-key
```

Without any key, the app returns a simple built-in recipe.

## Project Structure

```
├── src/main/
│   ├── java/com/recipe/          # Spring Boot backend
│   ├── resources/
│   │   ├── static/               # CSS, compiled JS
│   │   ├── templates/            # Thymeleaf HTML
│   │   └── application.properties
│   └── typescript/               # TS source files
├── models/                        # Trained TF models (gitignored)
├── data/                          # RecipeNLG dataset (gitignored)
├── python_api_service.py          # Flask inference API
├── recipe_model_training.ipynb    # Training notebook
├── download_dataset.py            # Kaggle download script
└── requirements.txt               # Python deps
```

## API Endpoints

### Ingredients
- `GET /api/ingredients` - List all
- `POST /api/ingredients` - Add ingredient
- `PUT /api/ingredients/{id}` - Update
- `DELETE /api/ingredients/{id}` - Delete

### Recipes
- `POST /api/recipes/generate` - Generate new recipe
- `GET /api/recipes` - List all
- `GET /api/recipes/{id}` - Get by ID
- `GET /api/recipes/type/{type}` - Filter by type
- `DELETE /api/recipes/{id}` - Delete

## Development

**Watch TypeScript changes:**
```bash
npm run watch
```

**Hot reload:** Spring Boot DevTools included (auto-restart on Java changes).

## Troubleshooting

**"JAVA_HOME not found":** Set `JAVA_HOME` to your JDK path (not `javapath`).

**"showTab is not defined":** Clear browser cache and refresh.

**Empty recipe instructions:** Retrain model with RecipeNLG (current model was trained on 4 samples).

**Python API connection refused:** Ensure Flask is running on port 5001 and `ai.python.api.url` is set.

## License

MIT

## License

MIT
