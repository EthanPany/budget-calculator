import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CssBaseline } from '@mui/material';
import FileUploadPage from './pages/FileUploadPage';
import DashboardPage from './pages/DashboardPage';

const App: React.FC = () => {
  return (
    <>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/upload" element={<FileUploadPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="*" element={<Navigate to="/upload" />} />
        </Routes>
      </Router>
    </>
  );
}

export default App;
