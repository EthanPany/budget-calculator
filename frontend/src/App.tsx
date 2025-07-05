import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import FileUploadPage from './pages/FileUploadPage';
import DashboardPage from './pages/DashboardPage';
import { DataProvider } from './contexts/DataContext';

const App: React.FC = () => {
  return (
    <DataProvider>
      <Router>
        <Routes>
          <Route path="/upload" element={<FileUploadPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="*" element={<Navigate to="/upload" />} />
        </Routes>
      </Router>
    </DataProvider>
  );
}

export default App;
