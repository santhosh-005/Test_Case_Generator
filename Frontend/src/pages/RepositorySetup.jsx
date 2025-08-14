import React, { useState } from 'react';
import Button from '../components/Button.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import apiService from '../services/apiService.js';

const RepositorySetup = ({ onRepositorySet }) => {
  const [formData, setFormData] = useState({
    owner: '',
    repo: '',
    token: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [repository, setRepository] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.owner || !formData.repo) {
      setError('Owner and repository name are required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await apiService.validateRepository(
        formData.owner, 
        formData.repo, 
        formData.token || null
      );
      
      if (result.success) {
        setRepository(result.repository);
        onRepositorySet({
          owner: formData.owner,
          repo: formData.repo,
          token: formData.token || null,
          repository: result.repository
        });
      } else {
        setError(result.error || 'Repository validation failed');
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const parseGitHubUrl = (url) => {
    const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)/);
    if (match) {
      const [, owner, repo] = match;
      setFormData(prev => ({
        ...prev,
        owner,
        repo: repo.replace('.git', '')
      }));
    }
  };

  const handleUrlPaste = (e) => {
    const url = e.target.value;
    if (url.includes('github.com')) {
      parseGitHubUrl(url);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Setup GitHub Repository</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            GitHub Repository URL (Optional)
          </label>
          <input
            type="text"
            placeholder="https://github.com/owner/repository"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            onPaste={handleUrlPaste}
            onChange={handleUrlPaste}
          />
          <p className="text-xs text-gray-500 mt-1">Or fill the fields below manually</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Repository Owner *
            </label>
            <input
              type="text"
              name="owner"
              value={formData.owner}
              onChange={handleInputChange}
              placeholder="facebook"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Repository Name *
            </label>
            <input
              type="text"
              name="repo"
              value={formData.repo}
              onChange={handleInputChange}
              placeholder="react"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            GitHub Token (Optional)
          </label>
          <input
            type="password"
            name="token"
            value={formData.token}
            onChange={handleInputChange}
            placeholder="ghp_..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-500 mt-1">
            Required for private repositories or to avoid rate limiting
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        {repository && (
          <div className="bg-green-50 border border-green-200 rounded-md p-4">
            <h3 className="text-green-800 font-medium">Repository Found!</h3>
            <p className="text-green-700 text-sm mt-1">
              {repository.full_name} - {repository.description || 'No description'}
            </p>
          </div>
        )}

        <div className="flex gap-4">
          <Button
            type="submit"
            disabled={loading}
            className="flex-1"
          >
            {loading ? 'Validating...' : 'Connect Repository'}
          </Button>
        </div>
      </form>

      {loading && <LoadingSpinner message="Validating repository..." />}
    </div>
  );
};

export default RepositorySetup;
