<<<<<<< HEAD

# VideoTube Backend

A YouTube-style backend REST API built with Node.js, Express, MongoDB, and Cloudinary. It supports user authentication, channels, videos, comments, likes, tweets, playlists, subscriptions, watch history, and channel analytics.

## Tech Stack

- Node.js and ES modules
- Express 5
- MongoDB and Mongoose
- JSON Web Tokens (JWT)
- bcrypt
- Multer
- Cloudinary
- CORS and cookie-parser

## Features

- User registration and login
- Access and refresh token authentication
- Password and account updates
- Avatar and cover image uploads
- Video publishing, editing, deletion, and publishing status
- Video comments and likes
- Tweet creation and management
- Playlists and playlist video management
- Channel subscriptions
- Watch history
- Channel statistics and video dashboard
- Health check endpoint

## Getting Started

### Prerequisites

- Node.js 18 or newer
- MongoDB database
- Cloudinary account

### Installation

```bash
npm install
```

Create a `.env` file in the project root:

```env
PORT=8000
MONGODB_URI=mongodb://127.0.0.1:27017
CORS_ORIGIN=http://localhost:3000
NODE_ENV=development

ACCESS_TOKEN_SECRET=your-access-token-secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your-refresh-token-secret
REFRESH_TOKEN_EXPIRY=10d

CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

The database name is fixed to `videotube` in `src/constants.js`, so the server connects to `<MONGODB_URI>/videotube`.

### Run the Server

```bash
npm run dev
```

The server runs at `http://localhost:8000` by default.

## Authentication

Protected routes require a valid access token in one of these formats:

```http
Authorization: Bearer <access-token>
```

```http
Cookie: accessToken=<access-token>
```

The login and registration responses provide the access token and refresh token. The refresh token can be sent to `/api/v1/users/refresh-token` to obtain new tokens.

## API Routes

All routes are prefixed with `/api/v1`.

### Health Check

| Method | Endpoint       | Description                   |
| ------ | -------------- | ----------------------------- |
| GET    | `/healthcheck` | Check that the API is running |

### Users

| Method | Endpoint                 | Description                                          | Authentication |
| ------ | ------------------------ | ---------------------------------------------------- | -------------- |
| POST   | `/users/register`        | Register a user with avatar and optional cover image | No             |
| POST   | `/users/login`           | Log in                                               | No             |
| POST   | `/users/logout`          | Log out                                              | Yes            |
| POST   | `/users/refresh-token`   | Refresh access tokens                                | Refresh token  |
| POST   | `/users/change-password` | Change password                                      | Yes            |
| GET    | `/users/current-user`    | Get the current user                                 | Yes            |
| PATCH  | `/users/update-account`  | Update account details                               | Yes            |
| PATCH  | `/users/avatar`          | Update avatar                                        | Yes            |
| PATCH  | `/users/cover-image`     | Update cover image                                   | Yes            |
| GET    | `/users/c/:username`     | Get a channel profile                                | Yes            |
| GET    | `/users/history`         | Get watch history                                    | Yes            |

### Videos

| Method | Endpoint                          | Description                             |
| ------ | --------------------------------- | --------------------------------------- |
| GET    | `/videos`                         | Get videos with optional query filters  |
| POST   | `/videos`                         | Publish a video                         |
| GET    | `/videos/:videoId`                | Get a video and add it to watch history |
| PATCH  | `/videos/:videoId`                | Update a video                          |
| DELETE | `/videos/:videoId`                | Delete a video                          |
| PATCH  | `/videos/toggle/publish/:videoId` | Toggle video publish status             |

All video routes require authentication.

### Comments

| Method | Endpoint                 | Description              |
| ------ | ------------------------ | ------------------------ |
| GET    | `/comments/:videoId`     | Get comments for a video |
| POST   | `/comments/:videoId`     | Add a comment            |
| PATCH  | `/comments/c/:commentId` | Update a comment         |
| DELETE | `/comments/c/:commentId` | Delete a comment         |

All comment routes require authentication.

### Likes

| Method | Endpoint                     | Description           |
| ------ | ---------------------------- | --------------------- |
| POST   | `/likes/toggle/v/:videoId`   | Toggle a video like   |
| POST   | `/likes/toggle/c/:commentId` | Toggle a comment like |
| POST   | `/likes/toggle/t/:tweetId`   | Toggle a tweet like   |
| GET    | `/likes/videos`              | Get liked videos      |

All like routes require authentication.

### Tweets

| Method | Endpoint               | Description        |
| ------ | ---------------------- | ------------------ |
| POST   | `/tweets`              | Create a tweet     |
| GET    | `/tweets/user/:userId` | Get tweets by user |
| PATCH  | `/tweets/:tweetId`     | Update a tweet     |
| DELETE | `/tweets/:tweetId`     | Delete a tweet     |

All tweet routes require authentication.

### Playlists

| Method | Endpoint                                | Description              |
| ------ | --------------------------------------- | ------------------------ |
| POST   | `/playlist`                             | Create a playlist        |
| GET    | `/playlist/:playlistId`                 | Get a playlist           |
| PATCH  | `/playlist/:playlistId`                 | Update a playlist        |
| DELETE | `/playlist/:playlistId`                 | Delete a playlist        |
| PATCH  | `/playlist/add/:videoId/:playlistId`    | Add a video              |
| PATCH  | `/playlist/remove/:videoId/:playlistId` | Remove a video           |
| GET    | `/playlist/user/:userId`                | Get playlists for a user |

All playlist routes require authentication.

### Subscriptions

| Method | Endpoint                         | Description                          |
| ------ | -------------------------------- | ------------------------------------ |
| GET    | `/subscriptions/c/:channelId`    | Get channel subscribers              |
| POST   | `/subscriptions/c/:channelId`    | Toggle channel subscription          |
| GET    | `/subscriptions/u/:subscriberId` | Get channels subscribed to by a user |

All subscription routes require authentication.

### Dashboard

| Method | Endpoint            | Description            |
| ------ | ------------------- | ---------------------- |
| GET    | `/dashboard/stats`  | Get channel statistics |
| GET    | `/dashboard/videos` | Get channel videos     |

All dashboard routes require authentication.

## Project Structure

```text
src/
  controllers/   Route handler and business logic
  db/            MongoDB connection
  middlewares/   Authentication and file upload middleware
  models/        Mongoose schemas
  routes/        Express route definitions
  utils/         API helpers and Cloudinary integration
  app.js         Express application setup
  index.js       Server entry point
  constants.js   Shared constants
public/          Static files
postman/         Postman assets
```

## Development Notes

- Uploaded files are temporarily stored through Multer and uploaded to Cloudinary.
- Request bodies are limited to 16 KB.
- CORS credentials and origins are configured through `CORS_ORIGIN`.
- Keep `.env` out of source control.
  \=======

# Youtube-Backend

> > > > > > > 6dfa0ab97f1ecc5a98eb39d69ce549e20da3f4b4
