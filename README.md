# VideoTube Backend

A YouTube-style backend REST API built with **Node.js, Express, MongoDB, and Cloudinary**.

It handles everything a video platform needs behind the scenes: user accounts, channels, video uploads, comments, likes, tweets, playlists, subscriptions, watch history, and channel analytics.

> **New to backend projects?** This repository contains only the server (the "API"). It does not include a website or app. You can test it with tools like [Postman](https://www.postman.com/) or `curl`, or connect your own frontend to it.

---

## Table of Contents

1. [What Can It Do?](#what-can-it-do)
2. [Tech Stack](#tech-stack)
3. [Quick Start](#quick-start)
4. [Environment Variables](#environment-variables)
5. [How Authentication Works](#how-authentication-works)
6. [Try It Out](#try-it-out)
7. [API Reference](#api-reference)
8. [Project Structure](#project-structure)
9. [Development Notes](#development-notes)
10. [Troubleshooting](#troubleshooting)

---

## What Can It Do?

| Area | What you can do |
| ---- | --------------- |
| **Accounts** | Register, log in, log out, change your password, update your profile |
| **Profile images** | Upload an avatar and a cover image |
| **Videos** | Publish, edit, delete, and show or hide (publish/unpublish) videos |
| **Comments & likes** | Comment on videos; like videos, comments, and tweets |
| **Tweets** | Post short text updates, like on a community feed |
| **Playlists** | Create playlists and add or remove videos |
| **Subscriptions** | Subscribe to channels and see who subscribes to whom |
| **Watch history** | Automatically records the videos a user watches |
| **Dashboard** | View channel statistics and a list of your own videos |
| **Health check** | A simple endpoint to confirm the server is running |

---

## Tech Stack

| Tool | Why it is used |
| ---- | -------------- |
| **Node.js** (ES modules) | Runs JavaScript on the server |
| **Express 5** | Web framework for creating routes and handling requests |
| **MongoDB + Mongoose** | Database and the tool used to define and query data models |
| **JSON Web Tokens (JWT)** | Proves who a user is after they log in |
| **bcrypt** | Securely hashes passwords so they are never stored as plain text |
| **Multer** | Receives uploaded files (images, videos) |
| **Cloudinary** | Cloud storage where uploaded files are kept |
| **CORS & cookie-parser** | Controls which websites may call the API and reads cookies |

---

## Quick Start

### 1. Prerequisites

Install or set up the following before you begin:

- [Node.js](https://nodejs.org/) **18 or newer** (check with `node -v`)
- A **MongoDB** database, either local ([download](https://www.mongodb.com/try/download/community)) or hosted ([MongoDB Atlas](https://www.mongodb.com/atlas), free tier available)
- A free [Cloudinary](https://cloudinary.com/) account (for image and video storage)

### 2. Get the code and install dependencies

```bash
git clone <your-repository-url>
cd <project-folder>
npm install
```

### 3. Create your `.env` file

Create a file named `.env` in the project's root folder (next to `package.json`) and paste in the values below. Replace the placeholders with your own details. See [Environment Variables](#environment-variables) for what each one means.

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

### 4. Start the server

```bash
npm run dev
```

The server starts at **http://localhost:8000** by default.

### 5. Check that it works

Open this address in your browser or run the command below:

```bash
curl http://localhost:8000/api/v1/healthcheck
```

If you get a success response, you're ready to go.

---

## Environment Variables

Environment variables are private settings kept in the `.env` file. **Never share this file or upload it to GitHub.**

| Variable | Description | Example |
| -------- | ----------- | ------- |
| `PORT` | Port the server listens on | `8000` |
| `MONGODB_URI` | Your MongoDB connection string (without the database name) | `mongodb://127.0.0.1:27017` |
| `CORS_ORIGIN` | The website address allowed to call this API | `http://localhost:3000` |
| `NODE_ENV` | Current environment (`development` or `production`) | `development` |
| `ACCESS_TOKEN_SECRET` | A long, random secret used to sign access tokens | any long random string |
| `ACCESS_TOKEN_EXPIRY` | How long an access token stays valid | `1d` (1 day) |
| `REFRESH_TOKEN_SECRET` | A different long, random secret used to sign refresh tokens | any long random string |
| `REFRESH_TOKEN_EXPIRY` | How long a refresh token stays valid | `10d` (10 days) |
| `CLOUDINARY_CLOUD_NAME` | Found on your Cloudinary dashboard | `my-cloud` |
| `CLOUDINARY_API_KEY` | Found on your Cloudinary dashboard | `123456789012345` |
| `CLOUDINARY_API_SECRET` | Found on your Cloudinary dashboard | `abc123...` |

**Good to know:**

- The database name is fixed to `videotube` in `src/constants.js`. The server connects to `<MONGODB_URI>/videotube`, so don't add a database name to `MONGODB_URI`.
- Use two different, hard-to-guess values for the two token secrets.

---

## How Authentication Works

Many routes are **protected**, meaning you must be logged in to use them.

1. **Log in or register.** The response includes an **access token** and a **refresh token**.
2. **Send the access token** with every protected request, in one of two ways:

   ```http
   Authorization: Bearer <access-token>
   ```

   or as a cookie:

   ```http
   Cookie: accessToken=<access-token>
   ```

3. **When the access token expires**, send your refresh token to `POST /api/v1/users/refresh-token` to get a new pair of tokens without logging in again.

| Token | Purpose | Lifetime (default) |
| ----- | ------- | ------------------ |
| Access token | Used on every protected request | Short (`1d`) |
| Refresh token | Used only to get new tokens | Longer (`10d`) |

---

## Try It Out

> The request fields below are typical for this kind of project. If a request fails, check the matching controller in `src/controllers/` for the exact field names.

**Register a user** (sent as form data because it includes image files):

```bash
curl -X POST http://localhost:8000/api/v1/users/register \
  -F "fullName=Jane Doe" \
  -F "email=jane@example.com" \
  -F "username=janedoe" \
  -F "password=StrongPassword123" \
  -F "avatar=@/path/to/avatar.jpg" \
  -F "coverImage=@/path/to/cover.jpg"
```

**Log in:**

```bash
curl -X POST http://localhost:8000/api/v1/users/login \
  -H "Content-Type: application/json" \
  -d '{"email": "jane@example.com", "password": "StrongPassword123"}'
```

**Call a protected route** using the access token from the login response:

```bash
curl http://localhost:8000/api/v1/users/current-user \
  -H "Authorization: Bearer <access-token>"
```

Prefer a visual tool? Import the collection from the `postman/` folder into Postman.

---

## API Reference

All routes start with **`/api/v1`**. For example, the health check is `http://localhost:8000/api/v1/healthcheck`.

Routes marked **Yes** under *Auth* need a valid access token.

### Health Check

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/healthcheck` | Check that the API is running |

### Users

| Method | Endpoint | Description | Auth |
| ------ | -------- | ----------- | ---- |
| POST | `/users/register` | Create an account (avatar required, cover image optional) | No |
| POST | `/users/login` | Log in | No |
| POST | `/users/logout` | Log out | Yes |
| POST | `/users/refresh-token` | Get new access and refresh tokens | Refresh token |
| POST | `/users/change-password` | Change your password | Yes |
| GET | `/users/current-user` | Get the logged-in user | Yes |
| PATCH | `/users/update-account` | Update account details | Yes |
| PATCH | `/users/avatar` | Update avatar | Yes |
| PATCH | `/users/cover-image` | Update cover image | Yes |
| GET | `/users/c/:username` | Get a channel profile | Yes |
| GET | `/users/history` | Get your watch history | Yes |

### Videos

All video routes require authentication.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/videos` | List videos (supports optional query filters) |
| POST | `/videos` | Publish a video |
| GET | `/videos/:videoId` | Get a video and add it to your watch history |
| PATCH | `/videos/:videoId` | Update a video |
| DELETE | `/videos/:videoId` | Delete a video |
| PATCH | `/videos/toggle/publish/:videoId` | Switch a video between published and unpublished |

### Comments

All comment routes require authentication.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/comments/:videoId` | Get comments on a video |
| POST | `/comments/:videoId` | Add a comment |
| PATCH | `/comments/c/:commentId` | Update a comment |
| DELETE | `/comments/c/:commentId` | Delete a comment |

### Likes

All like routes require authentication. "Toggle" means: like if not yet liked, un-like if already liked.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST | `/likes/toggle/v/:videoId` | Toggle like on a video |
| POST | `/likes/toggle/c/:commentId` | Toggle like on a comment |
| POST | `/likes/toggle/t/:tweetId` | Toggle like on a tweet |
| GET | `/likes/videos` | Get videos you have liked |

### Tweets

All tweet routes require authentication.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST | `/tweets` | Create a tweet |
| GET | `/tweets/user/:userId` | Get tweets by a user |
| PATCH | `/tweets/:tweetId` | Update a tweet |
| DELETE | `/tweets/:tweetId` | Delete a tweet |

### Playlists

All playlist routes require authentication.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST | `/playlist` | Create a playlist |
| GET | `/playlist/:playlistId` | Get a playlist |
| PATCH | `/playlist/:playlistId` | Update a playlist |
| DELETE | `/playlist/:playlistId` | Delete a playlist |
| PATCH | `/playlist/add/:videoId/:playlistId` | Add a video to a playlist |
| PATCH | `/playlist/remove/:videoId/:playlistId` | Remove a video from a playlist |
| GET | `/playlist/user/:userId` | Get a user's playlists |

### Subscriptions

All subscription routes require authentication.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/subscriptions/c/:channelId` | Get a channel's subscribers |
| POST | `/subscriptions/c/:channelId` | Subscribe to or unsubscribe from a channel |
| GET | `/subscriptions/u/:subscriberId` | Get channels a user has subscribed to |

### Dashboard

All dashboard routes require authentication.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/dashboard/stats` | Get your channel statistics |
| GET | `/dashboard/videos` | Get your channel's videos |

---

## Project Structure

```text
src/
  controllers/   Logic that runs when a route is called
  db/            MongoDB connection setup
  middlewares/   Code that runs before controllers (login check, file upload)
  models/        Mongoose schemas (the shape of your data)
  routes/        Which URL goes to which controller
  utils/         Helper functions (API responses, Cloudinary upload)
  app.js         Express app setup
  index.js       Server entry point (start here)
  constants.js   Shared constants (e.g. database name)
public/          Static files
postman/         Postman collection for testing
```

**How a request flows:** `route` → `middleware` (e.g. check login, handle upload) → `controller` → `model` (database) → response.

---

## Development Notes

- Uploaded files are first saved temporarily on the server by Multer, then uploaded to Cloudinary.
- Request bodies are limited to **16 KB**. This applies to normal JSON data, not file uploads.
- CORS (which websites may call the API, and whether cookies are allowed) is controlled by `CORS_ORIGIN`.
- Add `.env` to your `.gitignore` so your secrets are never committed.

---

## Troubleshooting

| Problem | Likely cause and fix |
| ------- | -------------------- |
| Server won't start or can't connect to the database | Make sure MongoDB is running and `MONGODB_URI` is correct. |
| `401 Unauthorized` on a protected route | Your access token is missing, wrong, or expired. Log in again or use the refresh-token route. |
| Browser shows a CORS error | Set `CORS_ORIGIN` to the exact address of your frontend (including `http://` and the port). |
| Image or video upload fails | Check your three Cloudinary values in `.env`. Send files as form data, not JSON. |
| Changes to `.env` have no effect | Stop and restart the server after editing `.env`. |
| `Port already in use` | Change `PORT` in `.env`, or stop the other program using that port. |
