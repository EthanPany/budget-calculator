import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Paper } from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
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
    </Box>
  );
};

export default FileUploadPage;