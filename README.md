# Timely

**Timely** is a timetable and academic management application. Its backend is built with Node.js and Express and exposes REST APIs for authentication, timetable management and generation, attendance, announcements, user profiles, and dashboard statistics.

> Update the project-specific details below if your implementation differs. The directory tree is generated automatically from the current Git working tree.

## Features

- **Authentication** – authentication endpoints for application users.
- **Timetable management** – APIs for timetable operations.
- **Timetable generator** – endpoints for timetable-generation resources and operations.
- **Attendance** – attendance management endpoints.
- **Announcements** – announcement endpoints.
- **User profiles** – profile and user-management endpoints.
- **Dashboard** – aggregate statistics for students, faculty, subjects, timetables, classrooms, labs, and announcements.
- **Metadata** – branch, semester, and division metadata.

## Technology stack

- MERN STACK

## Project structure

<!-- BEGIN AUTO-GENERATED TREE -->
```text
Timely/
├── client/
│   ├── public/
│   │   ├── favicon.ico
│   │   ├── index.html
│   │   ├── logo192.png
│   │   ├── logo512.png
│   │   ├── manifest.json
│   │   └── robots.txt
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── Navigation.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── TimetableGenerator.jsx
│   │   │   │   └── UserManagement.jsx
│   │   │   ├── faculty/
│   │   │   │   ├── Announcements.jsx
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── Profile.jsx
│   │   │   │   ├── Timetable.jsx
│   │   │   │   └── TimetableRequest.jsx
│   │   │   ├── student/
│   │   │   │   ├── Announcement.jsx
│   │   │   │   ├── Assignment.jsx
│   │   │   │   ├── Attendance.jsx
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── Dashboard2.jsx
│   │   │   │   ├── Fees.jsx
│   │   │   │   ├── Grades.jsx
│   │   │   │   ├── Notification.jsx
│   │   │   │   ├── Profile.jsx
│   │   │   │   ├── style.css
│   │   │   │   └── Timetable.jsx
│   │   │   └── Login.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.css
│   │   ├── App.js
│   │   ├── App.jsx
│   │   ├── App.test.js
│   │   ├── index.css
│   │   ├── index.js
│   │   ├── logo.svg
│   │   ├── reportWebVitals.js
│   │   └── setupTests.js
│   ├── package-lock.json
│   ├── package.json
│   ├── postcss.config.js
│   ├── README.md
│   └── tailwind.config.js
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js
│   │   ├── controllers/
│   │   │   ├── announcementController.js
│   │   │   ├── attendanceController.js
│   │   │   ├── authController.js
│   │   │   ├── profileController.js
│   │   │   ├── timetableController.js
│   │   │   └── userController.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   └── errorHandler.js
│   │   ├── routes/
│   │   │   ├── announcement.js
│   │   │   ├── attendance.js
│   │   │   ├── auth.js
│   │   │   ├── profile.js
│   │   │   ├── timetable.js
│   │   │   ├── timetableApi.js
│   │   │   ├── timetableGenerator.js
│   │   │   └── users.js
│   │   └── utils/
│   │       ├── generateHash.js
│   │       └── generateToken.js
│   ├── package-lock.json
│   ├── package.json
│   └── server.js
├── .gitignore
├── package-lock.json
└── package.json
```
<!-- END AUTO-GENERATED TREE -->

## Getting started

### 1. Prerequisites

Install:

- Node.js (use the version specified by your project, if one is configured).
- npm.
- MongoDb.

### 2. Clone the repository

```bash
git clone https://github.com/MANAN-8017/Timely
cd Timely
```

### 3. Install dependencies

```bash
npm install
cd client && npm install
cd ../server && npm install
cd ..
npm install nodemon concurrently
```

### 4. Configure environment variables

Create a `.env` file in the backend root. The exact required database variables depend on `src/config/database.js`.

Example:

```env
PORT=5000
NODE_ENV=development
API_VERSION=1.0.0
FRONTEND_URL=http://localhost:3000
MONGO_URI=mongodb://localhost:27017/
```

### 5. Start the server

```bash
npm run dev
```

The server initializes the database before listening for requests. The default port is `5000`, unless `PORT` is set.

## API overview

The following route prefixes are mounted by the backend entry point:

| Area | Method / path |
|---|---|
| Health | `GET /api/health` |
| Authentication | `/api/auth` |
| Attendance | `/api/attendance` |
| Announcements | `/api/announcement` |
| Profiles | `/api/profile` |
| Timetable | `/api/timetable` |
| Timetable API | `/api/timetableApi` |
| Timetable generator | `/api/timetableGenerator` |
| Users | `/api/users` |
| Dashboard statistics | `GET /api/dashboard/stats` |
| Branch / semester metadata | `GET /api/metadata/branches-semesters` |

The exact methods and endpoint paths under each router are defined in the corresponding files in `src/routes/`.

## API Routes

<!-- BEGIN AUTO-GENERATED ROUTES -->
| Method | Endpoint | Source |
|---|---|---|
| `GET` | `/` | `server/server.js` |
| `GET` | `/*` | `server/server.js` |
| `GET` | `/api/dashboard/stats` | `server/server.js` |
| `GET` | `/api/health` | `server/server.js` |
| `GET` | `/api/metadata/branches-semesters` | `server/server.js` |
<!-- END AUTO-GENERATED ROUTES -->


### Health check

After starting the server, open:

```text
http://localhost:5000/api/health
```

A successful response should include `status: "OK"`.

## Automatically update the directory tree

The project includes `scripts/update-readme-tree.js`. It reads the file list from Git, respects standard `.gitignore` rules, and replaces only the section between the markers in this README.

Run it manually:

```bash
npm run readme:tree
```

To refresh the tree automatically before every `git commit`, install the local pre-commit hook:

```bash
npm run readme:hook
```

The hook runs the generator before Git creates a commit. If the README changes, it stages the updated README automatically.

You can also run the generator directly:

```bash
node scripts/update-readme-tree.js
```