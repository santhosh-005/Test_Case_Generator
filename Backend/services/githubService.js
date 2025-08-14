import axios from 'axios';

class GitHubService {
  constructor() {
    this.baseURL = 'https://api.github.com';
  }

  // Get repository contents
  async getRepositoryContents(owner, repo, path = '', token = null) {
    try {
      const headers = {};
      if (token) {
        headers.Authorization = `token ${token}`;
      }

      const response = await axios.get(
        `${this.baseURL}/repos/${owner}/${repo}/contents/${path}`,
        { headers }
      );

      return response.data;
    } catch (error) {
      console.error('Error fetching repository contents:', error.response?.data || error.message);
      throw new Error(`Failed to fetch repository contents: ${error.response?.data?.message || error.message}`);
    }
  }

  // Get file content
  async getFileContent(owner, repo, path, token = null) {
    try {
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

  // Get all code files recursively
  async getAllCodeFiles(owner, repo, path = '', token = null, fileTypes = ['.js', '.jsx', '.ts', '.tsx', '.py', '.java', '.cpp', '.c', '.cs', '.go', '.rb', '.php']) {
    try {
      const contents = await this.getRepositoryContents(owner, repo, path, token);
      let codeFiles = [];

      for (const item of contents) {
        if (item.type === 'file') {
          // Check if file has a code extension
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
        } else if (item.type === 'dir') {
          // Recursively get files from subdirectories
          const subFiles = await this.getAllCodeFiles(owner, repo, item.path, token, fileTypes);
          codeFiles = codeFiles.concat(subFiles);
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
