// Google OAuth utility functions for frontend authentication
import { jwtDecode } from 'jwt-decode';

// Load Google Identity Services script dynamically
export const loadGoogleScript = () => {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) {
      console.log('Google Identity Services already loaded');
      resolve();
      return;
    }

    // Check if script is already being loaded
    const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existingScript) {
      existingScript.onload = resolve;
      existingScript.onerror = reject;
      return;
    }

    console.log('Loading Google Identity Services script...');
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      console.log('Google Identity Services script loaded successfully');
      resolve();
    };
    script.onerror = (error) => {
      console.error('Failed to load Google Identity Services script:', error);
      reject(error);
    };
    document.head.appendChild(script);
  });
};

// Initialize Google Identity Services
export const initializeGoogleAuth = (clientId, callback) => {
  if (!window.google?.accounts?.id) {
    throw new Error('Google Identity Services not loaded');
  }

  window.google.accounts.id.initialize({
    client_id: clientId,
    callback: callback,
    auto_select: false,
    cancel_on_tap_outside: true,
  });
};

// Trigger Google sign-in prompt
export const promptGoogleSignIn = () => {
  if (!window.google?.accounts?.id) {
    throw new Error('Google Identity Services not loaded');
  }
  
  window.google.accounts.id.prompt();
};

// Decode Google ID token (for basic user info)
export const decodeGoogleToken = (credential) => {
  try {
    return jwtDecode(credential);
  } catch (error) {
    console.error('Error decoding Google token:', error);
    throw new Error('Invalid token');
  }
};

// Send credential to backend for verification and token exchange
export const verifyGoogleCredential = async (credential, apiUrl) => {
  try {
    console.log('Making request to:', `${apiUrl}/api/auth/google-verify`);
    
    const response = await fetch(`${apiUrl}/api/auth/google-verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ credential }),
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch (parseError) {
        console.error('Failed to parse error response:', parseError);
        errorData = { message: `HTTP ${response.status}: ${response.statusText}` };
      }
      console.error('Backend error response:', errorData);
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Successfully verified credential');
    return data;
  } catch (error) {
    console.error('Error verifying Google credential:', error);
    
    // Provide more specific error messages
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Network error: Unable to connect to the authentication server. Please check your internet connection.');
    }
    
    throw error;
  }
};
