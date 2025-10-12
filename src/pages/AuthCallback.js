import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Box, Typography, CircularProgress, Alert, Button } from '@mui/material';
import { handleGoogleCallback } from '../store/slices/authSlice';

const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [retryAfter, setRetryAfter] = useState(null);

  useEffect(() => {
    const token = searchParams.get('token');
    const errorParam = searchParams.get('error');
    const retryAfterParam = searchParams.get('retryAfter');

    if (errorParam) {
      console.error('Google authentication error:', errorParam);
      
      if (errorParam === 'rate_limit_exceeded') {
        setError('Google authentication rate limit exceeded');
        setRetryAfter(retryAfterParam ? parseInt(retryAfterParam) : 15);
        return;
      }
      
      navigate('/login?error=authentication_failed');
      return;
    }

    if (token) {
      dispatch(handleGoogleCallback(token));
      navigate('/');
    } else {
      navigate('/login');
    }
  }, [searchParams, dispatch, navigate]);

  const handleRetry = () => {
    // Clear any cached authentication state
    localStorage.removeItem('authToken');
    sessionStorage.clear();
    navigate('/login');
  };

  if (error) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'background.default',
          p: 3,
        }}
      >
        <Box sx={{ maxWidth: 500, textAlign: 'center' }}>
          <Alert severity="warning" sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Google Authentication Rate Limit Exceeded
            </Typography>
            <Typography variant="body2">
              {error}. Please wait {retryAfter} minutes before trying again.
            </Typography>
          </Alert>
          
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              What you can do:
            </Typography>
            <Typography variant="body2" component="ul" sx={{ textAlign: 'left', pl: 2 }}>
              <li>Wait 15-30 minutes before trying again</li>
              <li>Clear your browser cache and cookies</li>
              <li>Try using an incognito/private browser window</li>
              <li>Check your Google Cloud Console OAuth configuration</li>
            </Typography>
          </Box>
          
          <Button
            variant="contained"
            onClick={handleRetry}
            sx={{ mr: 2 }}
          >
            Try Again Later
          </Button>
          
          <Button
            variant="outlined"
            onClick={() => navigate('/login')}
          >
            Back to Login
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
      }}
    >
      <Box sx={{ textAlign: 'center' }}>
        <CircularProgress size={60} sx={{ mb: 2 }} />
        <Typography variant="h6" color="text.secondary">
          Completing authentication...
        </Typography>
      </Box>
    </Box>
  );
};

export default AuthCallback;
