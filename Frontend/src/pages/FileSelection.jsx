import React, { useState, useEffect } from 'react';
import Button from '../components/Button.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import apiService from '../services/apiService.js';

const FileSelection = ({ repositoryInfo, onFilesSelected }) => {
  const [files, setFiles] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadCodeFiles();
  }, [repositoryInfo]);

  const loadCodeFiles = async () => {
    setLoading(true);
    setError('');

    try {
      const result = await apiService.getCodeFiles(
        repositoryInfo.owner,
        repositoryInfo.repo,
        repositoryInfo.token
      );
      
      if (result.success) {
        setFiles(result.files);
      } else {
        setError('Failed to load repository files');
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileToggle = (filePath) => {
    setSelectedFiles(prev => {
      const newSet = new Set(prev);
      if (newSet.has(filePath)) {
        newSet.delete(filePath);
      } else {
        newSet.add(filePath);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    const filteredFiles = getFilteredFiles();
    if (selectedFiles.size === filteredFiles.length) {
      setSelectedFiles(new Set());
    } else {
      setSelectedFiles(new Set(filteredFiles.map(file => file.path)));
    }
  };

  const getFilteredFiles = () => {
    if (!searchTerm) return files;
    return files.filter(file => 
      file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      file.path.toLowerCase().includes(searchTerm.toLowerCase()) ||
      file.type.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const handleContinue = () => {
    const selectedFilesList = files.filter(file => selectedFiles.has(file.path));
    onFilesSelected(selectedFilesList);
  };

  const getFileIcon = (type) => {
    const iconMap = {
      'JavaScript': '🟨',
      'React JSX': '⚛️',
      'TypeScript': '🔷',
      'TypeScript React': '⚛️',
      'Python': '🐍',
      'Java': '☕',
      'C++': '🔧',
      'C': '🔧',
      'C#': '🔷',
      'Go': '🐹',
      'Ruby': '💎',
      'PHP': '🐘'
    };
    return iconMap[type] || '📄';
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const filteredFiles = getFilteredFiles();
  const fileTypes = [...new Set(files.map(file => file.type))];

  if (loading) {
    return <LoadingSpinner message="Loading repository files..." />;
  }

  return (
    <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Select Files for Testing</h2>
          <p className="text-gray-600 mt-1">
            Repository: {repositoryInfo.repository.full_name} ({files.length} code files found)
          </p>
        </div>
        <Button onClick={() => window.location.reload()} variant="outline">
          Change Repository
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      <div className="mb-6 space-y-4">
        <div className="flex gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search files..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <Button onClick={handleSelectAll} variant="outline">
            {selectedFiles.size === filteredFiles.length ? 'Deselect All' : 'Select All'}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {fileTypes.map(type => (
            <span key={type} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-sm">
              {getFileIcon(type)} {type}
            </span>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-lg">
          {filteredFiles.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              {files.length === 0 ? 'No code files found in this repository' : 'No files match your search'}
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredFiles.map((file) => (
                <div
                  key={file.path}
                  className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                    selectedFiles.has(file.path) ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                  }`}
                  onClick={() => handleFileToggle(file.path)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={selectedFiles.has(file.path)}
                        onChange={() => handleFileToggle(file.path)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <span className="text-lg">{getFileIcon(file.type)}</span>
                      <div>
                        <div className="font-medium text-gray-900">{file.name}</div>
                        <div className="text-sm text-gray-500">{file.path}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-700">{file.type}</div>
                      <div className="text-xs text-gray-500">{formatFileSize(file.size)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-between items-center">
        <p className="text-gray-600">
          {selectedFiles.size} of {filteredFiles.length} files selected
        </p>
        <Button
          onClick={handleContinue}
          disabled={selectedFiles.size === 0}
        >
          Generate Test Summaries ({selectedFiles.size})
        </Button>
      </div>
    </div>
  );
};

export default FileSelection;
