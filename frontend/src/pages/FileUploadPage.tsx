import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Paper, Button } from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';

const FileUploadPage: React.FC = () => {
  const navigate = useNavigate();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    console.log(acceptedFiles);
    // Here you would handle the file upload logic
    // For now, we'll just navigate to the dashboard
    navigate('/dashboard');
  }, [navigate]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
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
          <Typography variant="h6">Drop the files here ...</Typography>
        ) : (
          <Typography variant="h6">Drag 'n' drop some files here, or click to select files</Typography>
        )}
      </Paper>
      <Button
        variant="contained"
        sx={{ mt: 4 }}
        onClick={() => navigate('/dashboard')}
      >
        Go to Dashboard
      </Button>
    </Box>
  );
};

export default FileUploadPage;