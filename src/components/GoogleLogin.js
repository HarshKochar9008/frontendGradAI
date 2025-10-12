import React, { useState, useEffect, useCallback } from 'react';
import { Button, Box, Alert, Snackbar } from '@mui/material';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { handleGoogleCallback } from '../store/slices/authSlice';
import { loadGoogleScript, initializeGoogleAuth, promptGoogleSignIn, verifyGoogleCredential } from '../utils/googleAuth';

const GoogleLogin = ({ text = "Continue with Google" }) => {
  const [showRateLimitAlert, setShowRateLimitAlert] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Load Google Identity Services script
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await loadGoogleScript();
        const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
        
        console.log('Environment check:', {
          clientId: clientId ? 'Set' : 'Not set',
          apiUrl: import.meta.env.VITE_API_URL || 'Using default',
          nodeEnv: import.meta.env.NODE_ENV
        });
        
        if (!clientId) {
          console.error('Google Client ID not found in environment variables');
          console.error('Available env vars:', Object.keys(import.meta.env));
          setShowRateLimitAlert(true);
          return;
        }
        initializeGoogleAuth(clientId, handleCredentialResponse);
      } catch (error) {
        console.error('Failed to load Google Identity Services:', error);
        setShowRateLimitAlert(true);
      }
    };

    initializeAuth();
  }, []);

  const handleCredentialResponse = useCallback(async (response) => {
    setIsLoading(true);
    try {
      console.log('Google credential response received');
      
      const apiUrl = import.meta.env.VITE_API_URL || 'https://gradai.onrender.com';
      console.log('Verifying credential with API:', apiUrl);
      
      const data = await verifyGoogleCredential(response.credential, apiUrl);
      console.log('Backend response:', data);
      
      // Handle the response from your backend
      if (data.token) {
        console.log('Token received, dispatching to Redux store');
        const result = await dispatch(handleGoogleCallback(data.token));
        if (result.type.endsWith('fulfilled')) {
          console.log('Authentication successful, navigating to dashboard');
          navigate('/');
        } else {
          console.error('Authentication failed in Redux store:', result);
          throw new Error('Authentication failed');
        }
      } else {
        throw new Error(data.message || 'Authentication failed');
      }
    } catch (error) {
      console.error('Google authentication error:', error);
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        response: error.response
      });
      setShowRateLimitAlert(true);
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, navigate]);

  const handleGoogleLogin = () => {
    // Check if there's a rate limit error in URL params
    const urlParams = new URLSearchParams(window.location.search);
    const error = urlParams.get('error');
    
    if (error === 'rate_limit_exceeded') {
      setShowRateLimitAlert(true);
      return;
    }
    
    try {
      promptGoogleSignIn();
    } catch (error) {
      console.error('Failed to prompt Google sign-in:', error);
      setShowRateLimitAlert(true);
    }
  };

  return (
    <>
      <Button
        fullWidth
        variant="outlined"
        size="large"
        onClick={handleGoogleLogin}
        disabled={isLoading}
        sx={{
          py: 1.5,
          borderColor: 'grey.300',
          color: 'text.primary',
          '&:hover': {
            borderColor: 'grey.400',
            backgroundColor: 'grey.50',
          },
          '&:disabled': {
            opacity: 0.6,
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {isLoading ? (
            <Box sx={{ width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Box
                sx={{
                  width: 16,
                  height: 16,
                  border: '2px solid #f3f3f3',
                  borderTop: '2px solid #4285F4',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                  '@keyframes spin': {
                    '0%': { transform: 'rotate(0deg)' },
                    '100%': { transform: 'rotate(360deg)' },
                  },
                }}
              />
            </Box>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
          )}
          {isLoading ? 'Signing in...' : text}
        </Box>
      </Button>
      
      <Snackbar
        open={showRateLimitAlert}
        autoHideDuration={15000}
        onClose={() => setShowRateLimitAlert(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setShowRateLimitAlert(false)}
          severity="error"
          sx={{ width: '100%' }}
        >
          Google authentication failed. Please check the browser console for details.
          If this persists, ensure your environment variables are properly configured in Vercel.
        </Alert>
      </Snackbar>
    </>
  );
};

export default GoogleLogin;