import { GoogleGenerativeAI } from '@google/generative-ai';

class AIService {
  constructor() {
    this.genAI = null;
    this.model = null;
    this.apiKeyConfigured = false;
    
    // Initialize the service - this will be called later when we actually need it
  }

  // Initialize Gemini API (called lazily when first needed)
  initializeIfNeeded() {
    if (this.genAI !== null || this.apiKeyConfigured) {
      return; // Already initialized
    }
    
    if (process.env.GEMINI_API_KEY) {
      this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      this.apiKeyConfigured = true;
      console.log('✅ Gemini API initialized successfully!');
    } else {
      console.warn('⚠️  Gemini API key not found. Using mock responses.');
    }
  }

  // Generate test case summaries for multiple files
  async generateTestSummaries(files) {
    try {
      // Initialize Gemini API if needed
      this.initializeIfNeeded();
      
      // If Gemini is not configured, return mock summaries
      if (!this.apiKeyConfigured) {
        return this.generateMockSummaries(files);
      }

      const fileContents = files.map(file => ({
        name: file.name,
        path: file.path,
        type: file.type,
        content: file.content
      }));

      const prompt = this.createSummaryPrompt(fileContents);

      console.log('🤖 Generating test summaries with Gemini API...');
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const content = response.text();

      return this.parseTestSummaries(content, fileContents);
    } catch (error) {
      console.error('Error generating test summaries:', error);
      // Fallback to mock summaries on error
      return this.generateMockSummaries(files);
    }
  }

  // Generate detailed test code for a specific test case
  async generateDetailedTestCode(file, testSummary, framework = 'auto') {
    try {
      // Initialize Gemini API if needed
      this.initializeIfNeeded();
      
      // If Gemini is not configured, return mock test code
      if (!this.apiKeyConfigured) {
        return this.generateMockTestCode(file, testSummary, framework);
      }

      const testFramework = framework === 'auto' ? this.detectTestFramework(file.type) : framework;
      const prompt = this.createDetailedTestPrompt(file, testSummary, testFramework);

      console.log('🤖 Generating test code with Gemini API...');
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const generatedCode = response.text();

      // Clean up the generated code (remove markdown formatting if present)
      const cleanCode = this.cleanGeneratedCode(generatedCode);

      return {
        framework: testFramework,
        code: cleanCode,
        filename: this.generateTestFileName(file.name, testFramework)
      };
    } catch (error) {
      console.error('Error generating detailed test code:', error);
      // Fallback to mock test code on error
      return this.generateMockTestCode(file, testSummary, framework);
    }
  }

  // Create prompt for test summaries
  createSummaryPrompt(files) {
    let prompt = "You are an expert software testing engineer. Analyze the following code files and generate comprehensive test case summaries.\n\n";
    prompt += "For each file, provide 3-5 test case summaries that cover:\n";
    prompt += "1. Unit tests for individual functions/methods\n";
    prompt += "2. Integration tests for component interactions\n";
    prompt += "3. Edge cases and error handling\n";
    prompt += "4. Boundary value testing\n\n";

    files.forEach((file, index) => {
      prompt += `File ${index + 1}: ${file.path} (${file.type})\n`;
      prompt += "```\n";
      prompt += file.content.substring(0, 2000); // Limit content length
      prompt += "\n```\n\n";
    });

    prompt += "IMPORTANT: Respond ONLY with valid JSON in this exact format:\n";
    prompt += `{
  "summaries": [
    {
      "file": "filename",
      "path": "filepath",
      "testCases": [
        {
          "id": "unique_id",
          "title": "Test Case Title",
          "description": "Detailed description of what this test case covers",
          "type": "unit|integration|edge_case",
          "priority": "high|medium|low",
          "estimatedComplexity": "simple|medium|complex"
        }
      ]
    }
  ]
}`;

    return prompt;
  }

  // Create prompt for detailed test code
  createDetailedTestPrompt(file, testSummary, framework) {
    let prompt = `You are an expert software testing engineer. Generate complete, executable test code for the following:\n\n`;
    prompt += `Source File: ${file.path} (${file.type})\n`;
    prompt += `Test Framework: ${framework}\n`;
    prompt += `Test Case: ${testSummary.title}\n`;
    prompt += `Description: ${testSummary.description}\n`;
    prompt += `Type: ${testSummary.type}\n\n`;
    prompt += "Source Code:\n```\n";
    prompt += file.content;
    prompt += "\n```\n\n";
    prompt += `Generate complete, executable ${framework} test code that:\n`;
    prompt += "1. Includes all necessary imports and setup\n";
    prompt += "2. Follows best practices for the testing framework\n";
    prompt += "3. Includes proper assertions and test data\n";
    prompt += "4. Handles async operations if needed\n";
    prompt += "5. Includes meaningful test descriptions and comments\n\n";
    prompt += "IMPORTANT: Return ONLY the test code without any markdown formatting, explanations, or additional text. Start directly with the code.";

    return prompt;
  }

  // Parse test summaries from AI response
  parseTestSummaries(content, files) {
    try {
      // Clean the response - sometimes Gemini adds extra text
      let cleanedContent = content.trim();
      
      // Find JSON content between first { and last }
      const firstBrace = cleanedContent.indexOf('{');
      const lastBrace = cleanedContent.lastIndexOf('}');
      
      if (firstBrace !== -1 && lastBrace !== -1) {
        cleanedContent = cleanedContent.substring(firstBrace, lastBrace + 1);
      }
      
      const parsed = JSON.parse(cleanedContent);
      return parsed;
    } catch (error) {
      console.error('Error parsing test summaries:', error);
      console.log('Raw response:', content);
      return this.createFallbackSummaries(files);
    }
  }

  // Clean generated code from markdown formatting
  cleanGeneratedCode(code) {
    // Remove markdown code blocks
    let cleaned = code.replace(/```[\w]*\n?/g, '');
    
    // Remove any leading/trailing whitespace
    cleaned = cleaned.trim();
    
    // If the code starts with a language identifier line, remove it
    const lines = cleaned.split('\n');
    if (lines.length > 0 && lines[0].match(/^(javascript|python|java|cpp|c|csharp|go|ruby|php)$/i)) {
      lines.shift();
      cleaned = lines.join('\n');
    }
    
    return cleaned;
  }

  // Create fallback summaries if AI response parsing fails
  createFallbackSummaries(files) {
    return {
      summaries: files.map(file => ({
        file: file.name,
        path: file.path,
        testCases: [
          {
            id: `${file.name}_basic_test`,
            title: `Basic functionality test for ${file.name}`,
            description: `Test the main functions and methods in ${file.name}`,
            type: "unit",
            priority: "high",
            estimatedComplexity: "medium"
          },
          {
            id: `${file.name}_edge_cases`,
            title: `Edge cases for ${file.name}`,
            description: `Test edge cases and error handling in ${file.name}`,
            type: "edge_case",
            priority: "medium",
            estimatedComplexity: "medium"
          }
        ]
      }))
    };
  }

  // Detect appropriate test framework based on file type
  detectTestFramework(fileType) {
    const frameworkMap = {
      'JavaScript': 'Jest',
      'React JSX': 'Jest + React Testing Library',
      'TypeScript': 'Jest',
      'TypeScript React': 'Jest + React Testing Library',
      'Python': 'pytest',
      'Java': 'JUnit 5',
      'C++': 'Google Test',
      'C': 'Unity',
      'C#': 'NUnit',
      'Go': 'Go testing',
      'Ruby': 'RSpec',
      'PHP': 'PHPUnit'
    };

    return frameworkMap[fileType] || 'Jest';
  }

  // Generate test file name based on framework
  generateTestFileName(originalName, framework) {
    const nameWithoutExt = originalName.substring(0, originalName.lastIndexOf('.'));
    const extension = originalName.substring(originalName.lastIndexOf('.'));

    const frameworkExtensions = {
      'Jest': '.test.js',
      'Jest + React Testing Library': '.test.jsx',
      'pytest': '_test.py',
      'JUnit 5': 'Test.java',
      'Google Test': '_test.cpp',
      'Unity': '_test.c',
      'NUnit': 'Tests.cs',
      'Go testing': '_test.go',
      'RSpec': '_spec.rb',
      'PHPUnit': 'Test.php'
    };

    const testExtension = frameworkExtensions[framework] || '.test' + extension;
    return nameWithoutExt + testExtension;
  }

  // Generate mock summaries for development/demo purposes
  generateMockSummaries(files) {
    return {
      summaries: files.map(file => ({
        file: file.name,
        path: file.path,
        testCases: [
          {
            id: `${file.name}_basic_functionality`,
            title: `Basic functionality test for ${file.name}`,
            description: `Test the main functions and methods in ${file.name} to ensure they work as expected`,
            type: "unit",
            priority: "high",
            estimatedComplexity: "medium"
          },
          {
            id: `${file.name}_edge_cases`,
            title: `Edge cases for ${file.name}`,
            description: `Test edge cases, boundary conditions, and error handling in ${file.name}`,
            type: "edge_case",
            priority: "medium",
            estimatedComplexity: "medium"
          },
          {
            id: `${file.name}_integration`,
            title: `Integration test for ${file.name}`,
            description: `Test how ${file.name} integrates with other components and external dependencies`,
            type: "integration",
            priority: "high",
            estimatedComplexity: "complex"
          }
        ]
      }))
    };
  }

  // Generate mock test code for development/demo purposes
  generateMockTestCode(file, testSummary, framework = 'auto') {
    const testFramework = framework === 'auto' ? this.detectTestFramework(file.type) : framework;
    const filename = this.generateTestFileName(file.name, testFramework);
    
    const mockCode = this.createMockTestTemplate(file, testSummary, testFramework);

    return {
      framework: testFramework,
      code: mockCode,
      filename: filename
    };
  }

  // Create mock test template based on framework
  createMockTestTemplate(file, testSummary, framework) {
    const templates = {
      'Jest': `// Test file for ${file.name}
import { describe, test, expect } from '@jest/globals';
// Import your module here
// import { functionName } from './${file.name.replace(/\.(js|jsx)$/, '')}';

describe('${testSummary.title}', () => {
  test('${testSummary.description}', () => {
    // TODO: Implement test logic based on the actual functions in ${file.name}
    // Example:
    // const result = functionName(testInput);
    // expect(result).toBe(expectedOutput);
    expect(true).toBe(true); // Placeholder - replace with actual test
  });

  test('should handle edge cases', () => {
    // TODO: Test edge cases and error conditions
    // Example:
    // expect(() => functionName(invalidInput)).toThrow();
    expect(true).toBe(true); // Placeholder
  });

  test('should validate input parameters', () => {
    // TODO: Test input validation
    expect(true).toBe(true); // Placeholder
  });
});`,

      'Jest + React Testing Library': `// Test file for ${file.name}
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
// Import your component here
// import ComponentName from './${file.name.replace(/\.(jsx|tsx)$/, '')}';

describe('${testSummary.title}', () => {
  test('${testSummary.description}', () => {
    // TODO: Implement component test
    // render(<ComponentName />);
    // expect(screen.getByText('expected text')).toBeInTheDocument();
    expect(true).toBe(true); // Placeholder
  });

  test('should handle user interactions', () => {
    // TODO: Test user interactions
    // render(<ComponentName />);
    // fireEvent.click(screen.getByRole('button'));
    // expect(/* assertion */).toBe(true);
    expect(true).toBe(true); // Placeholder
  });

  test('should render with different props', () => {
    // TODO: Test different prop combinations
    expect(true).toBe(true); // Placeholder
  });
});`,

      'pytest': `"""Test file for ${file.name}"""
import pytest
# Import your module here
# from ${file.name.replace('.py', '')} import function_name

class Test${file.name.replace('.py', '').replace(/[^a-zA-Z0-9]/g, '')}:
    """${testSummary.title}"""
    
    def test_${testSummary.id.replace(/[^a-zA-Z0-9_]/g, '_')}(self):
        """${testSummary.description}"""
        # TODO: Implement test logic based on actual functions in ${file.name}
        # result = function_name(test_input)
        # assert result == expected_output
        assert True  # Placeholder - replace with actual test
        
    def test_edge_cases(self):
        """Test edge cases and error handling"""
        # TODO: Test edge cases
        # with pytest.raises(ValueError):
        #     function_name(invalid_input)
        assert True  # Placeholder
        
    def test_input_validation(self):
        """Test input parameter validation"""
        # TODO: Test input validation
        assert True  # Placeholder
        
    @pytest.fixture
    def sample_data(self):
        """Provide sample data for tests"""
        # TODO: Return test data
        return {}`,

      'JUnit 5': `import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Assertions.*;
import static org.junit.jupiter.api.Assertions.*;

@DisplayName("${testSummary.title}")
class ${file.name.replace('.java', '')}Test {
    
    private ${file.name.replace('.java', '')} testInstance;
    
    @BeforeEach
    void setUp() {
        // TODO: Initialize test instance
        // testInstance = new ${file.name.replace('.java', '')}();
    }
    
    @Test
    @DisplayName("${testSummary.description}")
    void test${testSummary.id.replace(/[^a-zA-Z0-9]/g, '')}() {
        // TODO: Implement test logic based on actual methods in ${file.name}
        // Type result = testInstance.methodName(testInput);
        // assertEquals(expectedOutput, result);
        assertTrue(true); // Placeholder - replace with actual test
    }
    
    @Test
    @DisplayName("Test edge cases and error handling")
    void testEdgeCases() {
        // TODO: Test edge cases
        // assertThrows(IllegalArgumentException.class, () -> {
        //     testInstance.methodName(invalidInput);
        // });
        assertTrue(true); // Placeholder
    }
    
    @Test
    @DisplayName("Test input validation")
    void testInputValidation() {
        // TODO: Test input parameter validation
        assertTrue(true); // Placeholder
    }
}`
    };

    return templates[framework] || templates['Jest'];
  }
}

export default new AIService();
