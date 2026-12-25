# OdinBook API

A REST API for the OdinBook social media application. It provides authentication, profiles, posts, reactions, comments, bookmarks, follows, notifications, conversations, and post/people discovery.

## Tech stack

- Node.js and Express 5
- PostgreSQL
- Prisma ORM
- Passport.js with local authentication
- Express sessions stored in PostgreSQL
- bcrypt password hashing
- Cloudinary image uploads
- Multer
- Express Validator

## Features

- Session-based registration, login, logout, and authenticated user lookup
- User profiles and profile updates
- Create posts with an image URL or an uploaded image
- Feed, liked posts, saved posts, and profile posts with cursor pagination
- LOVE, FIRE, and LAUGH reactions
- Comments and bookmarks
- Follow requests, acceptance, and declining
- Notifications for reactions, comments, and accepted follow requests
- Direct conversations and unread message counts
- Post, tag, and people discovery

## Requirements

- Node.js 18 or newer
- PostgreSQL
- A Cloudinary account for image uploads

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the project root:

```env
PORT=8081
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/odin_book?schema=public"
SESSION_SECRET="replace-with-a-long-random-secret"
CLIENT_URL="http://localhost:3000"
CLOUDINARY_CLOUD_NAME="your-cloudinary-cloud-name"
CLOUDINARY_API_KEY="your-cloudinary-api-key"
CLOUDINARY_API_SECRET="your-cloudinary-api-secret"
```

3. Apply Prisma migrations:

```bash
npx prisma migrate deploy
```

For local development, you can create and apply migrations with:

```bash
npx prisma migrate dev
```

4. Generate the Prisma client if needed:

```bash
npx prisma generate
```

5. Start the API:

```bash
npm start
```

For automatic restarts during development:

```bash
npm run dev
```

The server defaults to `http://localhost:3000`; set `PORT` to use a different port. CORS allows `CLIENT_URL` and credentials are enabled.

## Authentication

Most endpoints require an authenticated Express session cookie. Register or log in first, and send subsequent requests with the session cookie:

```http
POST /api/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

The login response sets the `connect.sid` session cookie. The cookie is HTTP-only and should be sent by the client when making authenticated requests.

In browser clients, configure the HTTP client to include credentials. For example:

```javascript
fetch("http://localhost:8081/api/me", {
  credentials: "include",
});
```

For cross-origin cookie sessions, the frontend must use the configured `CLIENT_URL`, and the API and frontend must use compatible cookie security settings in production.

## API routes

All routes are prefixed with `/api`.

### Authentication

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/api/register` | Create an account |
| `POST` | `/api/login` | Start a session |
| `GET` | `/api/me` | Get the authenticated user |
| `POST` | `/api/logout` | End the current session |

### Profiles

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/profile/:username` | Get a public user profile |
| `PATCH` | `/api/profile` | Update the authenticated user's profile |

### Posts and interactions

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/api/post` | Create a post with optional multipart image upload |
| `GET` | `/api/profile/:username/posts` | Get posts by a user |
| `GET` | `/api/posts/feed` | Get the authenticated user's feed |
| `GET` | `/api/posts/saved` | Get saved posts |
| `GET` | `/api/posts/liked` | Get liked posts |
| `PUT` | `/api/posts/:postId/reaction` | Set or remove a reaction |
| `POST` | `/api/posts/:postId/bookmark` | Toggle a bookmark |
| `POST` | `/api/posts/:postId/comments` | Add a comment |
| `GET` | `/api/posts/:id/comments` | List comments for a post |

Post list endpoints accept an optional `cursor` query parameter. Successful responses include `nextCursor`, when another page is available.

For an uploaded post image, use multipart form data with the field name `image`. The maximum file size is 5 MB, and only image MIME types are accepted.

Reaction types are `LOVE`, `FIRE`, and `LAUGH`. Send the type in the JSON body:

```json
{
  "type": "LOVE"
}
```

Send `type: null` or omit `type` to remove a reaction.

### People and follows

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/people` | List people |
| `POST` | `/api/people/:id/follow` | Send or accept a follow action |
| `DELETE` | `/api/people/:id/follow` | Unfollow a person |
| `GET` | `/api/people/requests` | List pending follow requests |
| `POST` | `/api/people/requests/:id/accept` | Accept a follow request |
| `DELETE` | `/api/people/requests/:id` | Decline a follow request |

### Notifications

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/notifications` | List notifications |
| `GET` | `/api/notifications/unread-count` | Get the unread notification count |
| `POST` | `/api/notifications/read` | Mark notifications as read |

### Conversations

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/conversations` | List conversations |
| `POST` | `/api/conversations` | Start or retrieve a conversation |
| `GET` | `/api/conversations/:id/messages` | List conversation messages |
| `POST` | `/api/conversations/:id/messages` | Send a message |
| `GET` | `/api/messages/unread-count` | Get the unread message count |

### Explore

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/explore/posts` | Search posts |
| `GET` | `/api/explore/tags` | Get trending tags |
| `GET` | `/api/explore/people` | Search people |

## Response format

Successful operations commonly return a JSON object such as:

```json
{
  "success": true,
  "message": "Operation completed successfully"
}
```

Data responses usually include a `success` flag and resource-specific fields, for example `profile`, `posts`, `comments`, or `conversations`.

Errors follow this general shape:

```json
{
  "success": false,
  "message": "A human-readable error message"
}
```

## Database

Prisma models are defined in `prisma/schema.prisma`. The schema includes users, posts, comments, reactions, bookmarks, follows, notifications, conversations, messages, and sessions.

Useful Prisma commands:

```bash
npx prisma studio
npx prisma migrate dev
npx prisma migrate deploy
npx prisma generate
npx prisma validate
```

## Development notes

- Session data is persisted using `PrismaSessionStore`.
- Uploaded images are streamed directly to Cloudinary; files are not stored locally.
- Email addresses in public profile responses are hidden except for the profile owner.
- Username validation allows letters, numbers, and underscores.
