# Vercel Google OAuth Deployment Troubleshooting Guide

## Quick Fix Checklist

### 1. Environment Variables Setup
Ensure these environment variables are set in your Vercel dashboard:

```bash
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
VITE_API_URL=https://gradai.onrender.com
```

**Steps to add environment variables in Vercel:**
1. Go to your Vercel dashboard
2. Select your project
3. Go to Settings → Environment Variables
4. Add each variable with the `VITE_` prefix
5. Redeploy your application

### 2. Google Cloud Console Configuration
Verify your Google OAuth client is configured correctly:

**Authorized JavaScript Origins:**
```
https://your-app-name.vercel.app
http://localhost:3000 (for local development)
```

**Authorized Redirect URIs:**
```
https://your-app-name.vercel.app
https://your-app-name.vercel.app/auth/callback
http://localhost:3000 (for local development)
```

### 3. Common Issues and Solutions

#### Issue: "Google Client ID not found"
**Solution:**
- Check that `VITE_GOOGLE_CLIENT_ID` is set in Vercel environment variables
- Ensure the variable name has the `VITE_` prefix
- Redeploy after adding environment variables

#### Issue: "Invalid redirect URI"
**Solution:**
- Add your Vercel domain to Google Cloud Console
- Ensure the protocol is `https://` (not `http://`)
- Check for typos in the domain name

#### Issue: "Network error: Unable to connect to the authentication server"
**Solution:**
- Verify your backend API is running
- Check that `VITE_API_URL` points to the correct backend URL
- Ensure CORS is configured on your backend to allow requests from your Vercel domain

#### Issue: "Authentication failed" or generic errors
**Solution:**
- Check browser console for detailed error messages
- Verify your backend `/api/auth/google-verify` endpoint is working
- Test the backend endpoint directly with a tool like Postman

### 4. Debugging Steps

#### Step 1: Check Environment Variables
Open your deployed app and check the browser console. You should see:
```
Environment check: {
  clientId: 'Set',
  apiUrl: 'https://gradai.onrender.com',
  nodeEnv: 'production'
}
```

If `clientId` shows 'Not set', your environment variables aren't configured correctly.

#### Step 2: Test Backend Connectivity
Check if your backend API is accessible:
```bash
curl -X GET https://gradai.onrender.com/api/health
```

#### Step 3: Verify Google OAuth Configuration
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to APIs & Services → Credentials
3. Click on your OAuth 2.0 Client ID
4. Verify the authorized origins and redirect URIs include your Vercel domain

### 5. Backend Requirements

Your backend must have an endpoint that:
1. Accepts POST requests to `/api/auth/google-verify`
2. Expects JSON body: `{ "credential": "google_id_token" }`
3. Verifies the Google ID token
4. Returns JSON: `{ "token": "your_jwt_token", "user": {...} }`
5. Has CORS configured to allow requests from your Vercel domain

### 6. Testing Checklist

#### Local Testing:
- [ ] Environment variables set in `.env.local`
- [ ] Backend running locally
- [ ] Google OAuth working locally

#### Production Testing:
- [ ] Environment variables set in Vercel
- [ ] Backend deployed and accessible
- [ ] Google OAuth configured for production domain
- [ ] CORS configured for production

### 7. Emergency Fallback

If Google OAuth continues to fail, you can temporarily implement a simple email/password login while debugging:

1. Create a fallback login form
2. Add a toggle between Google OAuth and email/password
3. Use this to identify if the issue is specific to Google OAuth or a broader authentication problem

### 8. Getting Help

If you're still experiencing issues:
1. Check the browser console for detailed error messages
2. Check your Vercel function logs
3. Verify your backend logs
4. Test the Google OAuth flow step by step

### 9. Security Notes

- Never commit environment variables to your repository
- Use HTTPS in production (Vercel handles this automatically)
- Regularly rotate your Google OAuth credentials
- Monitor your Google Cloud Console for suspicious activity

## Quick Commands

### Check Vercel Environment Variables:
```bash
vercel env ls
```

### Add Environment Variable:
```bash
vercel env add VITE_GOOGLE_CLIENT_ID
```

### Redeploy:
```bash
vercel --prod
```
