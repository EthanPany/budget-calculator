import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Paper, Button, Divider } from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useData } from '../contexts/DataContext';

const FileUploadPage: React.FC = () => {
  const navigate = useNavigate();
  const { processCsv } = useData();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      processCsv(file);
      navigate('/dashboard');
    }
  }, [processCsv, navigate]);

  const handleDemoClick = useCallback(async () => {
    try {
      // Fetch the demo CSV file from the public folder
      const response = await fetch('/California 2052a19fea8981309ae8df393d4dda1c_all.csv');
      if (!response.ok) {
        throw new Error('Failed to fetch demo CSV file');
      }
      
      const csvText = await response.text();
      const blob = new Blob([csvText], { type: 'text/csv' });
      const file = new File([blob], 'demo.csv', { type: 'text/csv' });
      
      processCsv(file);
      navigate('/dashboard');
    } catch (error) {
      console.error('Error loading demo CSV:', error);
      alert('Failed to load demo CSV file. Please make sure the file exists in the public folder.');
    }
  }, [processCsv, navigate]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    multiple: false,
  });

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        bgcolor: 'background.default',
        p: 3,
      }}
    >
      <Typography variant="h2" component="h1" gutterBottom>
        Upload Your CSV
      </Typography>
      
      <Paper
        {...getRootProps()}
        sx={{
          p: 10,
          textAlign: 'center',
          cursor: 'pointer',
          border: `2px dashed`,
          borderColor: isDragActive ? 'primary.main' : 'grey.500',
          bgcolor: 'background.paper',
          color: 'text.secondary',
          '&:hover': {
            borderColor: 'primary.main',
          },
          mb: 3,
        }}
      >
        <input {...getInputProps()} />
        <UploadFileIcon sx={{ fontSize: 80, mb: 2 }} />
        {isDragActive ? (
          <Typography variant="h6">Drop the file here ...</Typography>
        ) : (
          <Typography variant="h6">Drag 'n' drop a CSV file here, or click to select a file</Typography>
        )}
      </Paper>

      <Divider sx={{ width: '100%', maxWidth: 400, mb: 3 }}>
        <Typography variant="body2" color="text.secondary">
          OR
        </Typography>
      </Divider>

      <Button
        variant="contained"
        size="large"
        startIcon={<PlayArrowIcon />}
        onClick={handleDemoClick}
        sx={{
          py: 1.5,
          px: 4,
          fontSize: '1.1rem',
        }}
      >
        Use Demo CSV File
      </Button>
      
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
        Click to load the sample California trip data and see the budget calculator in action
      </Typography>
    </Box>
  );
};

export default FileUploadPage;