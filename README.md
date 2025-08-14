# TestGen AI - GitHub-Integrated Test Case Generator

A full-stack application that connects to GitHub, lists code files from repositories, and uses AI to generate comprehensive test cases.

## Features

### Frontend (React)
- 🏗️ **GitHub Integration UI** - Authenticate and browse repository files
- 📁 **File Selection** - Select multiple files for test case generation
- 📋 **Test Case Summary View** - View AI-generated test case summaries
- 💻 **Detailed Test Code Generation** - Generate complete test code files
- 🎨 **Modern UI** - Clean, responsive interface with Tailwind CSS

### Backend (Node.js)
- 🔗 **GitHub API Integration** - Fetch repository files and content
- 🤖 **AI Test Case Generation** - Use Google Gemini to generate test summaries and code
- 🧪 **Multiple Testing Frameworks** - Support for Jest, pytest, JUnit, and more
- 📝 **Mock Responses** - Works without Gemini API key for development

## Supported Testing Frameworks

- **JavaScript/TypeScript**: Jest, Jest + React Testing Library
- **Python**: pytest
- **Java**: JUnit 5
- **C++**: Google Test
- **C**: Unity
- **C#**: NUnit
- **Go**: Go testing
- **Ruby**: RSpec
- **PHP**: PHPUnit

## Quick Start

### Prerequisites
- Node.js 16+ installed
- npm or yarn package manager

### 1. Clone and Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd Test_Generate

# Install backend dependencies
cd Backend
npm install

# Install frontend dependencies
cd ../Frontend
npm install
```

### 2. Environment Configuration

Create a `.env` file in the `Backend` directory:

```env
# Server Configuration
PORT=5000

# GitHub Configuration (Optional)
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret

# Google Gemini Configuration (Optional - will use mock responses if not provided)
GEMINI_API_KEY=your_gemini_api_key

# Frontend URL
FRONTEND_URL=http://localhost:5174
```

### 3. Start the Application

Start the backend server:
```bash
cd Backend
npm run dev
```

Start the frontend development server (in a new terminal):
```bash
cd Frontend
npm run dev
```

### 4. Access the Application

- Frontend: http://localhost:5174
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/api/health

## Usage Guide

### Step 1: Repository Setup
1. Enter a GitHub repository owner and name (e.g., `facebook/react`)
2. Optionally provide a GitHub token for private repos or higher rate limits
3. Click "Connect Repository" to validate

### Step 2: File Selection
1. Browse the list of code files found in the repository
2. Use the search feature to filter files
3. Select one or multiple files for test generation
4. Click "Generate Test Summaries"

### Step 3: Test Summaries
1. Review AI-generated test case summaries for each file
2. Each summary includes:
   - Test case title and description
   - Test type (unit, integration, edge case)
   - Priority level (high, medium, low)
   - Estimated complexity
3. Click "Generate Test Code" for any summary

### Step 4: Test Code
1. View the complete, executable test code
2. Copy the code to clipboard or download as a file
3. Add to your project's test directory
4. Run with your preferred testing framework

## API Documentation

### GitHub Endpoints

- `POST /api/github/validate-repo` - Validate repository access
- `POST /api/github/code-files` - Get all code files from repository
- `POST /api/github/file-content` - Get content of a specific file
- `POST /api/github/multiple-files` - Get content of multiple files

### AI Endpoints

- `POST /api/ai/generate-summaries` - Generate test case summaries
- `POST /api/ai/generate-test-code` - Generate detailed test code
- `GET /api/ai/frameworks` - List available testing frameworks

## Development Notes

### Without Gemini API Key
The application includes mock responses for AI features, so you can test the full workflow without a Gemini API key. The mock responses generate realistic test case summaries and code templates.

### With Gemini API Key
For production use or better test generation quality, add your Gemini API key to the `.env` file. The application uses Google's Gemini 1.5 Flash model for generating test cases.

### GitHub Rate Limiting
Public repositories can be accessed without authentication, but GitHub has rate limits (60 requests/hour). For better performance or private repositories, provide a GitHub token.

## Project Structure

```
Test_Generate/
├── Backend/
│   ├── routes/
│   │   ├── github.js          # GitHub API routes
│   │   └── ai.js              # AI generation routes
│   ├── services/
│   │   ├── githubService.js   # GitHub API integration
│   │   └── aiService.js       # OpenAI integration
│   ├── server.js              # Express server setup
│   └── package.json
└── Frontend/
    ├── src/
    │   ├── components/        # Reusable UI components
    │   ├── pages/            # Main application pages
    │   ├── services/         # API service layer
    │   └── App.jsx           # Main application component
    └── package.json
```

## Technologies Used

### Backend
- Node.js & Express.js
- Google Gemini API (Gemini 1.5 Flash)
- GitHub REST API
- Axios for HTTP requests

### Frontend
- React 19
- Tailwind CSS
- Axios for API calls
- Vite for development

## Future Enhancements

- **Pull Request Creation** - Automatically create PRs with generated tests
- **More Languages** - Support for additional programming languages
- **Test Coverage Analysis** - Analyze existing test coverage
- **Custom Test Templates** - User-defined test templates
- **Batch Processing** - Generate tests for entire repositories
- **CI/CD Integration** - Integrate with popular CI/CD platforms

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Troubleshooting

### Common Issues

1. **Backend won't start**: Check that port 5000 is available
2. **Frontend won't start**: Check that port 5174 is available
3. **GitHub API errors**: Verify repository names and check rate limits
4. **OpenAI errors**: Verify API key and check usage limits

### Support

For issues or questions, please open an issue in the GitHub repository.
