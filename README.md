# Google Auth Backend API

TypeScript-based Node.js Express API with Google OAuth 2.0 authentication.

## Features

- Google OAuth 2.0 authentication
- JWT-based session management
- TypeScript for type safety
- Express.js framework
- Passport.js for authentication strategies
- CORS enabled
- Environment-based configuration

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Google Cloud Console project with OAuth 2.0 credentials

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable Google+ API
4. Go to Credentials > Create Credentials > OAuth 2.0 Client ID
5. Configure the OAuth consent screen
6. Add authorized redirect URIs:
   - `http://localhost:5000/auth/google/callback` (development)
   - Your production callback URL (production)
7. Copy the Client ID and Client Secret

### 3. Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Update the `.env` file with your credentials:

```env
PORT=5000
NODE_ENV=development

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback

SESSION_SECRET=your_random_session_secret
JWT_SECRET=your_random_jwt_secret
JWT_EXPIRES_IN=7d

FRONTEND_URL=http://localhost:3000
```

## Running the Application

### Development Mode

```bash
npm run dev
```

### Production Build

```bash
npm run build
npm start
```

## API Endpoints

### Authentication

- `GET /auth/google` - Initiates Google OAuth flow
- `GET /auth/google/callback` - Google OAuth callback
- `GET /auth/logout` - Logout user
- `GET /auth/status` - Check authentication status
- `GET /auth/failure` - Authentication failure handler

### User

- `GET /api/user/profile` - Get user profile (requires JWT)

### Health Check

- `GET /health` - API health status

## Usage Example

### 1. Login Flow

```javascript
// Redirect user to Google login
window.location.href = 'http://localhost:5000/auth/google';

// After successful authentication, user is redirected to:
// http://localhost:3000/auth/callback?token=JWT_TOKEN
```

### 2. API Requests with JWT

```javascript
fetch('http://localhost:5000/api/user/profile', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
.then(res => res.json())
.then(data => console.log(data));
```

## Project Structure

```
google-auth-be/
├── src/
│   ├── config/
│   │   └── passport.ts          # Passport configuration
│   ├── middleware/
│   │   └── auth.middleware.ts   # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.routes.ts       # Authentication routes
│   │   └── user.routes.ts       # User routes
│   └── index.ts                 # Application entry point
├── .env.example                 # Environment variables template
├── .gitignore
├── nodemon.json                 # Nodemon configuration
├── package.json
├── tsconfig.json                # TypeScript configuration
└── README.md
```

## Security Notes

- Never commit `.env` file to version control
- Use strong, random secrets for SESSION_SECRET and JWT_SECRET
- Enable HTTPS in production
- Set `secure: true` for cookies in production
- Regularly update dependencies
- Validate and sanitize all user inputs

## License

ISC
