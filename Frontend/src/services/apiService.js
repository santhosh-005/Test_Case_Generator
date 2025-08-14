import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

class ApiService {
  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // GitHub API methods
  async validateRepository(owner, repo, token = null) {
    try {
      const response = await this.api.post('/github/validate-repo', {
        owner,
        repo,
        token
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to validate repository');
    }
  }

  async getCodeFiles(owner, repo, token = null) {
    try {
      const response = await this.api.post('/github/code-files', {
        owner,
        repo,
        token
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to fetch code files');
    }
  }

  async getFileContent(owner, repo, path, token = null) {
    try {
      const response = await this.api.post('/github/file-content', {
        owner,
        repo,
        path,
        token
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to fetch file content');
    }
  }

  async getMultipleFiles(owner, repo, files, token = null) {
    try {
      const response = await this.api.post('/github/multiple-files', {
        owner,
        repo,
        files,
        token
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to fetch multiple files');
    }
  }

  // AI API methods
  async generateTestSummaries(files) {
    try {
      const response = await this.api.post('/ai/generate-summaries', {
        files
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to generate test summaries');
    }
  }

  async generateTestCode(file, testSummary, framework = 'auto') {
    try {
      const response = await this.api.post('/ai/generate-test-code', {
        file,
        testSummary,
        framework
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to generate test code');
    }
  }

  async generateMultipleTests(tests, framework = 'auto') {
    try {
      const response = await this.api.post('/ai/generate-multiple-tests', {
        tests,
        framework
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to generate multiple tests');
    }
  }

  async getAvailableFrameworks() {
    try {
      const response = await this.api.get('/ai/frameworks');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to fetch frameworks');
    }
  }

  // Health check
  async healthCheck() {
    try {
      const response = await this.api.get('/health');
      return response.data;
    } catch (error) {
      throw new Error('Backend server is not reachable');
    }
  }
}

export default new ApiService();
