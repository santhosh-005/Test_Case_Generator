import React, { useState } from 'react';
import Header from './components/Header.jsx';
import RepositorySetup from './pages/RepositorySetup.jsx';
import FileSelection from './pages/FileSelection.jsx';
import TestSummaries from './pages/TestSummaries.jsx';
import TestCodeViewer from './pages/TestCodeViewer.jsx';
import './App.css';

function App() {
  const [currentStep, setCurrentStep] = useState('setup');
  const [repositoryInfo, setRepositoryInfo] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [generatedTest, setGeneratedTest] = useState(null);

  const handleRepositorySet = (repoInfo) => {
    setRepositoryInfo(repoInfo);
    setCurrentStep('files');
  };

  const handleFilesSelected = (files) => {
    setSelectedFiles(files);
    setCurrentStep('summaries');
  };

  const handleTestCodeGenerated = (testData) => {
    setGeneratedTest(testData);
    setCurrentStep('viewer');
  };

  const handleBackToSummaries = () => {
    setCurrentStep('summaries');
  };

  const handleGenerateMore = () => {
    setCurrentStep('summaries');
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 'setup':
        return <RepositorySetup onRepositorySet={handleRepositorySet} />;
      
      case 'files':
        return (
          <FileSelection
            repositoryInfo={repositoryInfo}
            onFilesSelected={handleFilesSelected}
          />
        );
      
      case 'summaries':
        return (
          <TestSummaries
            repositoryInfo={repositoryInfo}
            selectedFiles={selectedFiles}
            onTestCodeGenerated={handleTestCodeGenerated}
          />
        );
      
      case 'viewer':
        return (
          <TestCodeViewer
            generatedTest={generatedTest}
            onBack={handleBackToSummaries}
            onGenerateMore={handleGenerateMore}
          />
        );
      
      default:
        return <RepositorySetup onRepositorySet={handleRepositorySet} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      
      {/* Progress Indicator */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-center space-x-8">
            {[
              { step: 'setup', label: 'Repository Setup', icon: '🏗️' },
              { step: 'files', label: 'File Selection', icon: '📁' },
              { step: 'summaries', label: 'Test Summaries', icon: '📋' },
              { step: 'viewer', label: 'Test Code', icon: '💻' }
            ].map((item, index) => (
              <div
                key={item.step}
                className={`flex items-center space-x-2 ${
                  currentStep === item.step
                    ? 'text-blue-600 font-medium'
                    : index < ['setup', 'files', 'summaries', 'viewer'].indexOf(currentStep)
                    ? 'text-green-600'
                    : 'text-gray-400'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="text-sm">{item.label}</span>
                {index < 3 && (
                  <span className="ml-4 text-gray-300">→</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8">
        {renderCurrentStep()}
      </main>

      <footer className="bg-gray-800 text-white py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; 2025 TestGen AI. Built with React and Node.js.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
