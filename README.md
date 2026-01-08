# 🍳 AI Recipe Generator

A beautiful web-based application that uses AI to create delicious recipes for food and drinks based on your available ingredients. Features a stunning liquid glass (glassmorphism) UI inspired by modern iOS design.

![Java](https://img.shields.io/badge/Java-17-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.1-brightgreen)
![License](https://img.shields.io/badge/License-MIT-blue)

## ✨ Features

- 🎨 **Glassmorphism UI** - Modern, elegant liquid glass design
- 🤖 **AI-Powered** - Generate recipes using OpenAI's GPT
- 📦 **Ingredient Inventory** - Manage your available ingredients
- 🍽️ **Food & Drinks** - Create both food dishes and beverages
- 💾 **Recipe Storage** - Save and view your generated recipes
- 📱 **Responsive Design** - Works seamlessly on all devices

## 🚀 Getting Started

### Prerequisites

- Java 17 or higher
- Maven 3.6+ (or use included Maven wrapper)
- OpenAI API Key (for AI recipe generation)

### Installation

1. **Clone the repository**

   ```bash
   cd recipe
   ```

2. **Configure OpenAI API Key**

   Open `src/main/resources/application.properties` and update:

   ```properties
   ai.api.key=your-actual-openai-api-key-here
   ```

3. **Build the project**

   ```bash
   ./mvnw clean package
   ```

   Or on Windows:

   ```bash
   mvnw.cmd clean package
   ```

4. **Run the application**

   ```bash
   ./mvnw spring-boot:run
   ```

5. **Access the application**

   Open your browser and navigate to:

   ```
   http://localhost:8080
   ```

## 📖 Usage

### Managing Ingredients

1. Navigate to the **Inventory** tab
2. Add ingredients with their quantities and units
3. Categorize ingredients for better organization
4. Delete ingredients you no longer have

### Generating Recipes

1. Go to the **Generate Recipe** tab
2. Choose between **Food** or **Drink**
3. Select ingredients from your inventory
4. Optionally add dietary preferences (e.g., vegetarian, gluten-free)
5. Click **Generate Recipe** and let AI create your recipe!

### Viewing Saved Recipes

1. Visit the **My Recipes** tab
2. Filter by All, Food, or Drinks
3. Click on any recipe card to view full details
4. Delete recipes you no longer need

## 🏗️ Project Structure

```
recipe/
├── src/
│   ├── main/
│   │   ├── java/com/recipe/
│   │   │   ├── controller/       # REST controllers
│   │   │   ├── service/          # Business logic
│   │   │   ├── model/            # Entity models
│   │   │   ├── repository/       # Data access
│   │   │   └── dto/              # Data transfer objects
│   │   └── resources/
│   │       ├── static/           # CSS, JS files
│   │       │   ├── css/
│   │       │   └── js/
│   │       ├── templates/        # HTML templates
│   │       └── application.properties
│   └── test/                     # Test files
├── pom.xml                       # Maven configuration
└── README.md
```

## 🔧 Configuration

### Database

The application uses an in-memory H2 database by default. You can access the H2 console at:

```
http://localhost:8080/h2-console
```

Credentials:

- JDBC URL: `jdbc:h2:mem:recipedb`
- Username: `sa`
- Password: (leave empty)

### AI API

To use AI recipe generation, you need an OpenAI API key:

1. Sign up at [OpenAI](https://platform.openai.com/)
2. Generate an API key
3. Update `application.properties`:
   ```properties
   ai.api.key=sk-your-api-key-here
   ai.api.url=https://api.openai.com/v1/chat/completions
   ai.api.model=gpt-3.5-turbo
   ```

**Note:** Without a valid API key, the app will use a simple fallback recipe generator.

## 🛠️ Technologies Used

### Backend

- **Spring Boot 3.2.1** - Application framework
- **Spring Data JPA** - Data persistence
- **H2 Database** - In-memory database
- **Lombok** - Reduce boilerplate code
- **WebFlux** - HTTP client for API calls

### Frontend

- **HTML5** - Structure
- **CSS3** - Glassmorphism styling
- **JavaScript (Vanilla)** - Interactivity
- **Thymeleaf** - Template engine

## 🎨 Design Features

The UI implements **Glassmorphism** with:

- Semi-transparent frosted glass effects
- Backdrop blur filters
- Subtle shadows and borders
- Smooth animations and transitions
- Gradient backgrounds
- Floating glass orbs

## 🔌 API Endpoints

### Ingredients

- `GET /api/ingredients` - Get all ingredients
- `POST /api/ingredients` - Add new ingredient
- `GET /api/ingredients/{id}` - Get ingredient by ID
- `PUT /api/ingredients/{id}` - Update ingredient
- `DELETE /api/ingredients/{id}` - Delete ingredient

### Recipes

- `POST /api/recipes/generate` - Generate new recipe with AI
- `GET /api/recipes` - Get all recipes
- `GET /api/recipes/{id}` - Get recipe by ID
- `GET /api/recipes/type/{type}` - Filter recipes by type
- `DELETE /api/recipes/{id}` - Delete recipe

## 🧪 Development

### Running in Development Mode

The project includes Spring Boot DevTools for hot reloading:

```bash
./mvnw spring-boot:run
```

### Building for Production

```bash
./mvnw clean package
java -jar target/ai-recipe-generator-1.0.0.jar
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- OpenAI for the GPT API
- Spring Boot team for the excellent framework
- iOS design team for glassmorphism inspiration

## 📧 Contact

For questions or feedback, please open an issue in the repository.

---

**Enjoy creating delicious recipes with AI! 🎉**
