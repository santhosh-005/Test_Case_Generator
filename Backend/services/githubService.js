import axios from 'axios';

class GitHubService {
  constructor() {
    this.baseURL = 'https://api.github.com';
    this.requestCount = 0;
    this.lastReset = Date.now();
    this.cache = new Map();
  }

  // Rate limiting helper
  checkRateLimit() {
    const now = Date.now();
    // Reset counter every hour
    if (now - this.lastReset > 3600000) {
      this.requestCount = 0;
      this.lastReset = now;
    }
    
    // Limit to 50 requests per hour for safety (GitHub allows 60)
    if (this.requestCount >= 50) {
      throw new Error('Rate limit approached. Please wait before making more requests or add a GitHub token.');
    }
    
    this.requestCount++;
  }

  // Get repository contents with caching
  async getRepositoryContents(owner, repo, path = '', token = null) {
    const cacheKey = `${owner}/${repo}/${path}`;
    
    // Check cache first (valid for 5 minutes)
    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey);
      if (Date.now() - cached.timestamp < 300000) { // 5 minutes
        return cached.data;
      }
    }

    try {
      this.checkRateLimit();
      
      const headers = {};
      if (token) {
        headers.Authorization = `token ${token}`;
      }

      const response = await axios.get(
        `${this.baseURL}/repos/${owner}/${repo}/contents/${path}`,
        { headers }
      );

      // Cache the result
      this.cache.set(cacheKey, {
        data: response.data,
        timestamp: Date.now()
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching repository contents:', error.response?.data || error.message);
      throw new Error(`Failed to fetch repository contents: ${error.response?.data?.message || error.message}`);
    }
  }

  // Get file content
  async getFileContent(owner, repo, path, token = null) {
    try {
      this.checkRateLimit();
      
      const headers = {};
      if (token) {
        headers.Authorization = `token ${token}`;
      }

      const response = await axios.get(
        `${this.baseURL}/repos/${owner}/${repo}/contents/${path}`,
        { headers }
      );

      // Decode base64 content
      const content = Buffer.from(response.data.content, 'base64').toString('utf-8');
      
      return {
        ...response.data,
        decoded_content: content
      };
    } catch (error) {
      console.error('Error fetching file content:', error.response?.data || error.message);
      throw new Error(`Failed to fetch file content: ${error.response?.data?.message || error.message}`);
    }
  }

  // Get all code files using GitHub Search API (more efficient)
  async getAllCodeFiles(owner, repo, path = '', token = null, fileTypes = ['.js', '.jsx', '.ts', '.tsx', '.py', '.java', '.cpp', '.c', '.cs', '.go', '.rb', '.php']) {
    try {
      // Use GitHub Search API for better efficiency
      const searchResults = await this.searchCodeFiles(owner, repo, token, fileTypes);
      if (searchResults.length > 0) {
        return searchResults;
      }

      // Fallback to contents API with limited depth
      console.log('⚠️ Falling back to contents API with limited depth...');
      return await this.getAllCodeFilesLimited(owner, repo, path, token, fileTypes, 0, 3);
    } catch (error) {
      console.error('Error fetching code files:', error.response?.data || error.message);
      throw new Error(`Failed to fetch code files: ${error.response?.data?.message || error.message}`);
    }
  }

  // Search for code files using GitHub Search API
  async searchCodeFiles(owner, repo, token = null, fileTypes = []) {
    try {
      const codeFiles = [];
      const extensions = fileTypes.map(ext => ext.replace('.', '')); // Remove dots
      
      // Search for files by extension (limited to first few extensions to avoid too many requests)
      const mainExtensions = extensions.slice(0, 5); // Limit to first 5 extensions
      
      for (const ext of mainExtensions) {
        try {
          this.checkRateLimit();
          
          const headers = {};
          if (token) {
            headers.Authorization = `token ${token}`;
          }

          const response = await axios.get(
            `${this.baseURL}/search/code?q=extension:${ext}+repo:${owner}/${repo}&per_page=30`,
            { headers }
          );

          if (response.data.items) {
            for (const item of response.data.items) {
              codeFiles.push({
                name: item.name,
                path: item.path,
                size: 0, // Search API doesn't provide size
                download_url: item.html_url,
                type: this.getFileType(item.name)
              });
            }
          }
        } catch (searchError) {
          console.log(`Search failed for extension ${ext}:`, searchError.message);
          // Continue with other extensions
        }
      }

      return codeFiles;
    } catch (error) {
      console.log('Search API failed, will use fallback method');
      return [];
    }
  }

  // Limited recursive file fetching (fallback method)
  async getAllCodeFilesLimited(owner, repo, path = '', token = null, fileTypes = [], currentDepth = 0, maxDepth = 3) {
    if (currentDepth >= maxDepth) {
      console.log(`⚠️ Reached maximum depth (${maxDepth}), stopping recursion for path: ${path}`);
      return [];
    }

    try {
      const contents = await this.getRepositoryContents(owner, repo, path, token);
      let codeFiles = [];
      let fileCount = 0;

      for (const item of contents) {
        // Limit total files processed per directory
        if (fileCount >= 50) {
          console.log(`⚠️ Processed 50 files in ${path || 'root'}, skipping remaining files`);
          break;
        }

        if (item.type === 'file') {
          const hasCodeExtension = fileTypes.some(ext => item.name.toLowerCase().endsWith(ext));
          if (hasCodeExtension) {
            codeFiles.push({
              name: item.name,
              path: item.path,
              size: item.size,
              download_url: item.download_url,
              type: this.getFileType(item.name)
            });
          }
          fileCount++;
        } else if (item.type === 'dir' && currentDepth < maxDepth) {
          // Skip common non-code directories
          const skipDirs = ['node_modules', '.git', 'build', 'dist', 'coverage', '.vscode', '.idea', 'vendor'];
          if (!skipDirs.some(skip => item.name.toLowerCase().includes(skip))) {
            try {
              const subFiles = await this.getAllCodeFilesLimited(owner, repo, item.path, token, fileTypes, currentDepth + 1, maxDepth);
              codeFiles = codeFiles.concat(subFiles);
            } catch (subError) {
              console.log(`⚠️ Skipping directory ${item.path}: ${subError.message}`);
            }
          }
        }
      }

      return codeFiles;
    } catch (error) {
      console.error('Error fetching code files:', error.response?.data || error.message);
      throw new Error(`Failed to fetch code files: ${error.response?.data?.message || error.message}`);
    }
  }

  // Get file type based on extension
  getFileType(filename) {
    const extension = filename.split('.').pop().toLowerCase();
    const typeMap = {
      'js': 'JavaScript',
      'jsx': 'React JSX',
      'ts': 'TypeScript',
      'tsx': 'TypeScript React',
      'py': 'Python',
      'java': 'Java',
      'cpp': 'C++',
      'c': 'C',
      'cs': 'C#',
      'go': 'Go',
      'rb': 'Ruby',
      'php': 'PHP'
    };
    return typeMap[extension] || extension.toUpperCase();
  }

  // Validate repository exists
  async validateRepository(owner, repo, token = null) {
    try {
      const headers = {};
      if (token) {
        headers.Authorization = `token ${token}`;
      }

      const response = await axios.get(
        `${this.baseURL}/repos/${owner}/${repo}`,
        { headers }
      );

      return {
        valid: true,
        repository: {
          name: response.data.name,
          full_name: response.data.full_name,
          description: response.data.description,
          language: response.data.language,
          private: response.data.private
        }
      };
    } catch (error) {
      return {
        valid: false,
        error: error.response?.data?.message || error.message
      };
    }
  }
}

export default new GitHubService();
