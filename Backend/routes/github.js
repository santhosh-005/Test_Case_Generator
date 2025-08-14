import express from 'express';
import githubService from '../services/githubService.js';

const router = express.Router();

// Validate repository
router.post('/validate-repo', async (req, res) => {
  try {
    const { owner, repo, token } = req.body;

    if (!owner || !repo) {
      return res.status(400).json({ 
        error: 'Owner and repo are required' 
      });
    }

    const validation = await githubService.validateRepository(owner, repo, token);
    
    if (validation.valid) {
      res.json({
        success: true,
        repository: validation.repository
      });
    } else {
      res.status(404).json({
        success: false,
        error: validation.error
      });
    }
  } catch (error) {
    console.error('Repository validation error:', error);
    res.status(500).json({ 
      error: 'Failed to validate repository' 
    });
  }
});

// Get repository contents
router.post('/contents', async (req, res) => {
  try {
    const { owner, repo, path = '', token } = req.body;

    if (!owner || !repo) {
      return res.status(400).json({ 
        error: 'Owner and repo are required' 
      });
    }

    const contents = await githubService.getRepositoryContents(owner, repo, path, token);
    
    res.json({
      success: true,
      contents
    });
  } catch (error) {
    console.error('Repository contents error:', error);
    res.status(500).json({ 
      error: error.message 
    });
  }
});

// Get all code files from repository
router.post('/code-files', async (req, res) => {
  try {
    const { owner, repo, token } = req.body;

    if (!owner || !repo) {
      return res.status(400).json({ 
        error: 'Owner and repo are required' 
      });
    }

    const codeFiles = await githubService.getAllCodeFiles(owner, repo, '', token);
    
    res.json({
      success: true,
      files: codeFiles,
      count: codeFiles.length
    });
  } catch (error) {
    console.error('Code files fetch error:', error);
    res.status(500).json({ 
      error: error.message 
    });
  }
});

// Get file content
router.post('/file-content', async (req, res) => {
  try {
    const { owner, repo, path, token } = req.body;

    if (!owner || !repo || !path) {
      return res.status(400).json({ 
        error: 'Owner, repo, and path are required' 
      });
    }

    const fileContent = await githubService.getFileContent(owner, repo, path, token);
    
    res.json({
      success: true,
      file: {
        name: fileContent.name,
        path: fileContent.path,
        content: fileContent.decoded_content,
        size: fileContent.size,
        encoding: fileContent.encoding
      }
    });
  } catch (error) {
    console.error('File content fetch error:', error);
    res.status(500).json({ 
      error: error.message 
    });
  }
});

// Get multiple file contents
router.post('/multiple-files', async (req, res) => {
  try {
    const { owner, repo, files, token } = req.body;

    if (!owner || !repo || !files || !Array.isArray(files)) {
      return res.status(400).json({ 
        error: 'Owner, repo, and files array are required' 
      });
    }

    const fileContents = await Promise.all(
      files.map(async (filePath) => {
        try {
          const content = await githubService.getFileContent(owner, repo, filePath, token);
          return {
            name: content.name,
            path: content.path,
            content: content.decoded_content,
            size: content.size,
            type: githubService.getFileType(content.name)
          };
        } catch (error) {
          return {
            path: filePath,
            error: error.message
          };
        }
      })
    );

    const successfulFiles = fileContents.filter(file => !file.error);
    const failedFiles = fileContents.filter(file => file.error);

    res.json({
      success: true,
      files: successfulFiles,
      failed: failedFiles,
      total: files.length,
      successful: successfulFiles.length
    });
  } catch (error) {
    console.error('Multiple files fetch error:', error);
    res.status(500).json({ 
      error: error.message 
    });
  }
});

export default router;
