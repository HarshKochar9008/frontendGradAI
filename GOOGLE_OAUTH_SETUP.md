# Google OAuth Setup for Vercel Deployment

This guide will help you set up Google OAuth authentication for your frontend deployed on Vercel.

## Prerequisites

1. A Google Cloud Console project
2. Your frontend deployed on Vercel
3. Your backend API running (e.g., on Render)

## Step 1: Google Cloud Console Configuration

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project or create a new one
3. Enable the Google+ API:
   - Go to "APIs & Services" > "Library"
   - Search for "Google+ API" and enable it
   - Also enable "Google Identity Services API"

4. Create OAuth 2.0 credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth 2.0 Client IDs"
   - Choose "Web application"
   - Add authorized JavaScript origins:
     - `http://localhost:3000` (for local development)
     - `https://your-app.vercel.app` (your Vercel domain)
   - Add authorized redirect URIs:
     - `http://localhost:3000` (for local development)
     - `https://your-app.vercel.app` (your Vercel domain)
     - `https://your-app.vercel.app/auth/callback` (if using callback route)

## Step 2: Backend API Configuration

Your backend needs to have an endpoint that accepts Google ID tokens and verifies them. The endpoint should be:

```
POST /api/auth/google-verify
Content-Type: application/json

{
  "credential": "google_id_token_here"
}
```

The backend should:
1. Verify the Google ID token
2. Extract user information
3. Create or find the user in your database
4. Return a JWT token for your application

Example response:
```json
{
  "token": "your_jwt_token",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "User Name",
    "picture": "profile_picture_url"
  }
}
```

## Step 3: Vercel Environment Variables

1. Go to your Vercel dashboard
2. Navigate to your project
3. Go to "Settings" > "Environment Variables"
4. Add the following variables:

```
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
VITE_API_URL=https://your-backend-api.com
```

**Important Notes:**
- Use `VITE_` prefix for client-side environment variables
- The `VITE_API_URL` should point to your backend API (e.g., Render, Railway, etc.)
- Never expose sensitive secrets in client-side environment variables

## Step 4: Local Development Setup

1. Create a `.env.local` file in your project root:
```env
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
VITE_API_URL=http://localhost:5000
```

2. Make sure your backend is running locally on the specified port

## Step 5: Testing

1. **Local Testing:**
   - Start your backend server
   - Run `npm run dev` for your frontend
   - Test the Google login button

2. **Production Testing:**
   - Deploy to Vercel
   - Make sure environment variables are set
   - Test the Google login flow

## Troubleshooting

### Common Issues:

1. **"Google Client ID not found"**
   - Check that `VITE_GOOGLE_CLIENT_ID` is set in Vercel environment variables
   - Verify the environment variable name has the `VITE_` prefix

2. **"Invalid redirect URI"**
   - Check Google Cloud Console authorized redirect URIs
   - Make sure your Vercel domain is added
   - Ensure the protocol (https) is correct

3. **"Authentication failed"**
   - Check your backend API is running
   - Verify the `/api/auth/google-verify` endpoint exists
   - Check browser console for detailed error messages

4. **CORS Issues**
   - Make sure your backend allows requests from your Vercel domain
   - Check CORS configuration in your backend

### Debug Steps:

1. Check browser console for errors
2. Verify environment variables in Vercel dashboard
3. Test backend API endpoint directly
4. Check Google Cloud Console configuration

## Security Notes

- Never commit `.env` files to version control
- Use HTTPS in production
- Regularly rotate your Google OAuth credentials
- Implement proper error handling and rate limiting
- Validate all tokens on the backend

## Support

If you encounter issues:
1. Check the browser console for detailed error messages
2. Verify all configuration steps
3. Test with a simple implementation first
4. Check Google Cloud Console for any quota or permission issues
