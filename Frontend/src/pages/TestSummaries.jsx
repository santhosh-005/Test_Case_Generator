import React, { useState, useEffect } from 'react';
import Button from '../components/Button.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import apiService from '../services/apiService.js';

const TestSummaries = ({ repositoryInfo, selectedFiles, onTestCodeGenerated }) => {
  const [summaries, setSummaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [generatingTest, setGeneratingTest] = useState(null);

  useEffect(() => {
    generateSummaries();
  }, [selectedFiles]);

  const generateSummaries = async () => {
    setLoading(true);
    setError('');

    try {
      // First, get the content of selected files
      const fileContentsResult = await apiService.getMultipleFiles(
        repositoryInfo.owner,
        repositoryInfo.repo,
        selectedFiles.map(file => file.path),
        repositoryInfo.token
      );

      if (fileContentsResult.success) {
        // Generate test summaries using AI
        const summariesResult = await apiService.generateTestSummaries(
          fileContentsResult.files
        );

        if (summariesResult.success) {
          setSummaries(summariesResult.summaries);
        } else {
          setError('Failed to generate test summaries');
        }
      } else {
        setError('Failed to fetch file contents');
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateTestCode = async (file, testCase) => {
    setGeneratingTest(`${file.path}-${testCase.id}`);

    try {
      // Get the file content
      const fileContentResult = await apiService.getFileContent(
        repositoryInfo.owner,
        repositoryInfo.repo,
        file.path,
        repositoryInfo.token
      );

      if (fileContentResult.success) {
        const testCodeResult = await apiService.generateTestCode(
          fileContentResult.file,
          testCase
        );

        if (testCodeResult.success) {
          onTestCodeGenerated({
            file: fileContentResult.file,
            testCase,
            testCode: testCodeResult.testCode
          });
        }
      }
    } catch (error) {
      alert(`Failed to generate test code: ${error.message}`);
    } finally {
      setGeneratingTest(null);
    }
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: 'bg-red-100 text-red-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-green-100 text-green-800'
    };
    return colors[priority] || 'bg-gray-100 text-gray-800';
  };

  const getTypeIcon = (type) => {
    const icons = {
      unit: '🧪',
      integration: '🔗',
      edge_case: '⚠️',
      performance: '⚡',
      security: '🔒'
    };
    return icons[type] || '📝';
  };

  const getComplexityColor = (complexity) => {
    const colors = {
      simple: 'text-green-600',
      medium: 'text-yellow-600',
      complex: 'text-red-600'
    };
    return colors[complexity] || 'text-gray-600';
  };

  if (loading) {
    return <LoadingSpinner message="Generating test case summaries..." />;
  }

  return (
    <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Test Case Summaries</h2>
          <p className="text-gray-600 mt-1">
            Generated for {selectedFiles.length} files from {repositoryInfo.repository.full_name}
          </p>
        </div>
        <div className="space-x-2">
          <Button onClick={() => window.location.reload()} variant="outline">
            Start Over
          </Button>
          <Button onClick={generateSummaries} variant="secondary">
            Regenerate
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      <div className="space-y-6">
        {summaries.map((fileSummary, fileIndex) => (
          <div key={fileIndex} className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">{fileSummary.file}</h3>
              <p className="text-sm text-gray-600">{fileSummary.path}</p>
            </div>
            
            <div className="p-6">
              <div className="grid gap-4">
                {fileSummary.testCases.map((testCase, testIndex) => (
                  <div
                    key={testCase.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-lg">{getTypeIcon(testCase.type)}</span>
                          <h4 className="font-medium text-gray-900">{testCase.title}</h4>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(testCase.priority)}`}>
                            {testCase.priority}
                          </span>
                        </div>
                        <p className="text-gray-700 text-sm mb-2">{testCase.description}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span>Type: {testCase.type}</span>
                          <span className={getComplexityColor(testCase.estimatedComplexity)}>
                            Complexity: {testCase.estimatedComplexity}
                          </span>
                        </div>
                      </div>
                      <Button
                        onClick={() => handleGenerateTestCode(fileSummary, testCase)}
                        disabled={generatingTest === `${fileSummary.path}-${testCase.id}`}
                        size="small"
                      >
                        {generatingTest === `${fileSummary.path}-${testCase.id}` 
                          ? 'Generating...' 
                          : 'Generate Test Code'
                        }
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {summaries.length === 0 && !loading && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No test summaries generated</p>
          <Button onClick={generateSummaries} className="mt-4">
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
};

export default TestSummaries;
