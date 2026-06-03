# 🌐 SocialSpace — Mini Social Post App
> 3W Full Stack Internship — Task 1

A full-stack social feed application where users can sign up, create posts with text or images, like posts, and comment in real time.

---

## 🗂 Project Structure
```
social-app/
├── backend/          # Node.js + Express API
│   └── src/
│       ├── models/       # User.js, Post.js (MongoDB)
│       ├── controllers/  # authController, postController
│       ├── routes/       # auth.js, posts.js
│       ├── middleware/   # auth.js (JWT), upload.js (Cloudinary)
│       └── server.js
└── frontend/         # React.js + Material UI
    └── src/
        ├── api/          # axios.js, auth.js, posts.js
        ├── context/      # AuthContext.js
        ├── pages/        # LoginPage, SignupPage, FeedPage
        ├── components/
        │   ├── layout/   # Navbar
        │   └── post/     # PostCard, CreatePostModal, PostSkeleton
        ├── theme.js
        └── App.js
```

---

## ⚙️ Tech Stack
| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React.js, Material UI (MUI), React Router v6 |
| Backend    | Node.js, Express.js               |
| Database   | MongoDB Atlas (2 collections)     |
| Auth       | JWT (7-day expiry), bcryptjs      |
| Images     | Cloudinary (free tier)            |
| Deployment | Vercel (FE) · Render (BE) · MongoDB Atlas (DB) |

---

## 🚀 Local Setup

### 1. Clone the repo
```bash
git clone https://github.com/<your-username>/social-app.git
cd social-app
```

### 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env
# Fill in .env with your MongoDB URI, JWT secret, Cloudinary keys
npm run dev      # runs on http://localhost:5000
```

### 3. Frontend setup
```bash
cd frontend
npm install
cp .env.example .env
# Set REACT_APP_API_URL=http://localhost:5000/api
npm start        # runs on http://localhost:3000
```

---

## 🔑 Environment Variables

### Backend `.env`
| Variable                  | Description                     |
|---------------------------|---------------------------------|
| `PORT`                    | Server port (default 5000)      |
| `MONGO_URI`               | MongoDB Atlas connection string |
| `JWT_SECRET`              | Secret key for JWT signing      |
| `CLOUDINARY_CLOUD_NAME`   | Cloudinary cloud name           |
| `CLOUDINARY_API_KEY`      | Cloudinary API key              |
| `CLOUDINARY_API_SECRET`   | Cloudinary API secret           |
| `CLIENT_URL`              | Frontend URL (for CORS)         |

### Frontend `.env`
| Variable              | Description             |
|-----------------------|-------------------------|
| `REACT_APP_API_URL`   | Backend API base URL    |

---

## 📡 API Reference

### Auth
| Method | Endpoint           | Description      | Auth |
|--------|-------------------|------------------|------|
| POST   | `/api/auth/signup` | Create account   | ❌   |
| POST   | `/api/auth/login`  | Login            | ❌   |
| GET    | `/api/auth/me`     | Get current user | ✅   |

### Posts
| Method | Endpoint                              | Description       | Auth |
|--------|--------------------------------------|-------------------|------|
| GET    | `/api/posts?page=1&limit=10`          | Paginated feed    | Optional |
| POST   | `/api/posts`                          | Create post       | ✅   |
| DELETE | `/api/posts/:id`                      | Delete own post   | ✅   |
| POST   | `/api/posts/:id/like`                 | Toggle like       | ✅   |
| POST   | `/api/posts/:id/comments`             | Add comment       | ✅   |
| DELETE | `/api/posts/:id/comments/:commentId`  | Delete comment    | ✅   |

---

## ☁️ Deployment Guide

### MongoDB Atlas
1. Go to [cloud.mongodb.com](https://cloud.mongodb.com) → Create free cluster
2. Create a database user and whitelist `0.0.0.0/0`
3. Copy the connection string into backend `MONGO_URI`

### Cloudinary (image uploads)
1. Sign up at [cloudinary.com](https://cloudinary.com) (free tier)
2. Copy Cloud Name, API Key, API Secret into backend `.env`

### Render (Backend)
1. Push code to GitHub
2. New Web Service → connect repo → set root to `backend/`
3. Build command: `npm install` · Start command: `npm start`
4. Add all environment variables from `.env`
5. Copy the Render URL → set as `CLIENT_URL` in env

### Vercel (Frontend)
1. Import repo in [vercel.com](https://vercel.com)
2. Set root directory to `frontend/`
3. Add env var: `REACT_APP_API_URL=https://<your-render-url>/api`
4. Deploy!

---

## ✨ Features
- ✅ Signup & Login with JWT authentication
- ✅ Create posts with text, image, or both
- ✅ Public feed — see all users' posts
- ✅ Like / unlike posts (instant UI update)
- ✅ Comment on posts (add & delete)
- ✅ Delete own posts
- ✅ Infinite scroll pagination
- ✅ Responsive design (mobile + desktop)
- ✅ Loading skeletons for better UX
- ✅ Toast notifications
- ✅ Auto-logout on token expiry

---

## 📁 MongoDB Collections

### `users`
```json
{ "_id", "username", "email", "password" (hashed), "bio", "createdAt" }
```

### `posts`
```json
{ "_id", "author", "username", "content", "imageUrl", "imagePublicId",
  "likes": [userId, ...], "comments": [{ user, username, text, createdAt }],
  "createdAt" }
```
