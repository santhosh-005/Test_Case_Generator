import express from 'express';
import aiService from '../services/aiService.js';

const router = express.Router();

// Generate test case summaries
router.post('/generate-summaries', async (req, res) => {
  try {
    const { files } = req.body;

    if (!files || !Array.isArray(files) || files.length === 0) {
      return res.status(400).json({ 
        error: 'Files array is required and cannot be empty' 
      });
    }

    // Validate that all files have required properties
    for (const file of files) {
      if (!file.name || !file.path || !file.content) {
        return res.status(400).json({ 
          error: 'Each file must have name, path, and content properties' 
        });
      }
    }

    const summaries = await aiService.generateTestSummaries(files);
    
    res.json({
      success: true,
      summaries: summaries.summaries || [],
      totalFiles: files.length,
      generatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Test summaries generation error:', error);
    res.status(500).json({ 
      error: error.message 
    });
  }
});

// Generate detailed test code
router.post('/generate-test-code', async (req, res) => {
  try {
    const { file, testSummary, framework } = req.body;

    if (!file || !testSummary) {
      return res.status(400).json({ 
        error: 'File and testSummary are required' 
      });
    }

    if (!file.name || !file.path || !file.content) {
      return res.status(400).json({ 
        error: 'File must have name, path, and content properties' 
      });
    }

    if (!testSummary.title || !testSummary.description) {
      return res.status(400).json({ 
        error: 'Test summary must have title and description properties' 
      });
    }

    const testCode = await aiService.generateDetailedTestCode(file, testSummary, framework);
    
    res.json({
      success: true,
      testCode: {
        ...testCode,
        originalFile: file.path,
        testCase: testSummary.title,
        generatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Test code generation error:', error);
    res.status(500).json({ 
      error: error.message 
    });
  }
});

// Generate multiple test codes
router.post('/generate-multiple-tests', async (req, res) => {
  try {
    const { tests, framework } = req.body;

    if (!tests || !Array.isArray(tests) || tests.length === 0) {
      return res.status(400).json({ 
        error: 'Tests array is required and cannot be empty' 
      });
    }

    const results = await Promise.all(
      tests.map(async (test, index) => {
        try {
          const { file, testSummary } = test;
          const testCode = await aiService.generateDetailedTestCode(file, testSummary, framework);
          
          return {
            success: true,
            index,
            testCode: {
              ...testCode,
              originalFile: file.path,
              testCase: testSummary.title
            }
          };
        } catch (error) {
          return {
            success: false,
            index,
            error: error.message,
            file: test.file?.path || 'unknown'
          };
        }
      })
    );

    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);

    res.json({
      success: true,
      results: successful,
      failed,
      total: tests.length,
      successful: successful.length,
      generatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Multiple test generation error:', error);
    res.status(500).json({ 
      error: error.message 
    });
  }
});

// Get available test frameworks
router.get('/frameworks', (req, res) => {
  const frameworks = [
    { id: 'jest', name: 'Jest', languages: ['JavaScript', 'TypeScript'] },
    { id: 'jest-rtl', name: 'Jest + React Testing Library', languages: ['React JSX', 'TypeScript React'] },
    { id: 'pytest', name: 'pytest', languages: ['Python'] },
    { id: 'junit5', name: 'JUnit 5', languages: ['Java'] },
    { id: 'gtest', name: 'Google Test', languages: ['C++'] },
    { id: 'unity', name: 'Unity', languages: ['C'] },
    { id: 'nunit', name: 'NUnit', languages: ['C#'] },
    { id: 'go-testing', name: 'Go testing', languages: ['Go'] },
    { id: 'rspec', name: 'RSpec', languages: ['Ruby'] },
    { id: 'phpunit', name: 'PHPUnit', languages: ['PHP'] }
  ];

  res.json({
    success: true,
    frameworks
  });
});

export default router;
