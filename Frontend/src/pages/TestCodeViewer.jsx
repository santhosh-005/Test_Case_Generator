import React, { useState } from 'react';
import Button from '../components/Button.jsx';

const TestCodeViewer = ({ generatedTest, onBack, onGenerateMore }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(generatedTest.testCode.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([generatedTest.testCode.code], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = generatedTest.testCode.filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const formatFileSize = (code) => {
    const bytes = new Blob([code]).size;
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getLanguageFromFramework = (framework) => {
    const languageMap = {
      'Jest': 'javascript',
      'Jest + React Testing Library': 'javascript',
      'pytest': 'python',
      'JUnit 5': 'java',
      'Google Test': 'cpp',
      'Unity': 'c',
      'NUnit': 'csharp',
      'Go testing': 'go',
      'RSpec': 'ruby',
      'PHPUnit': 'php'
    };
    return languageMap[framework] || 'text';
  };

  return (
    <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Generated Test Code</h2>
          <div className="mt-2 space-y-1 text-sm text-gray-600">
            <p><strong>Original File:</strong> {generatedTest.file.path}</p>
            <p><strong>Test Case:</strong> {generatedTest.testCase.title}</p>
            <p><strong>Framework:</strong> {generatedTest.testCode.framework}</p>
            <p><strong>Generated:</strong> {new Date(generatedTest.testCode.generatedAt).toLocaleString()}</p>
          </div>
        </div>
        <div className="space-x-2">
          <Button onClick={onBack} variant="outline">
            ← Back to Summaries
          </Button>
          <Button onClick={onGenerateMore} variant="secondary">
            Generate More Tests
          </Button>
        </div>
      </div>

      <div className="mb-4">
        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <h3 className="font-medium text-gray-900 mb-2">Test Case Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="font-medium">Type:</span> {generatedTest.testCase.type}
            </div>
            <div>
              <span className="font-medium">Priority:</span> {generatedTest.testCase.priority}
            </div>
            <div>
              <span className="font-medium">Complexity:</span> {generatedTest.testCase.estimatedComplexity}
            </div>
          </div>
          <p className="mt-2 text-gray-700">{generatedTest.testCase.description}</p>
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <h3 className="font-medium text-gray-900">{generatedTest.testCode.filename}</h3>
            <span className="text-sm text-gray-500">
              {formatFileSize(generatedTest.testCode.code)}
            </span>
            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
              {generatedTest.testCode.framework}
            </span>
          </div>
          <div className="space-x-2">
            <Button
              onClick={handleCopyCode}
              size="small"
              variant="outline"
            >
              {copied ? '✓ Copied!' : '📋 Copy'}
            </Button>
            <Button
              onClick={handleDownload}
              size="small"
              variant="outline"
            >
              💾 Download
            </Button>
          </div>
        </div>

        <div className="relative">
          <pre className="bg-gray-900 text-gray-100 p-6 overflow-x-auto text-sm">
            <code className={`language-${getLanguageFromFramework(generatedTest.testCode.framework)}`}>
              {generatedTest.testCode.code}
            </code>
          </pre>
        </div>
      </div>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-md p-4">
        <h4 className="font-medium text-blue-900 mb-2">Next Steps</h4>
        <ul className="text-blue-800 text-sm space-y-1">
          <li>• Copy or download the test code</li>
          <li>• Add it to your project's test directory</li>
          <li>• Install required testing dependencies if needed</li>
          <li>• Run the test to ensure it works correctly</li>
          <li>• Modify the test as needed for your specific use case</li>
        </ul>
      </div>

      <div className="mt-6 flex justify-center space-x-4">
        <Button onClick={onBack} variant="outline">
          Generate Another Test
        </Button>
        <Button onClick={() => window.location.reload()}>
          Start New Session
        </Button>
      </div>
    </div>
  );
};

export default TestCodeViewer;
