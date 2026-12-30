# Timely

**Timely** is a timetable and academic management application. Its backend is built with Node.js and Express and exposes REST APIs for authentication, timetable management and generation, attendance, announcements, user profiles, and dashboard statistics.

## Features

- **Authentication** – authentication endpoints for application users.
- **Announcements** – announcement endpoints.
- **User profiles** – profile and user-management endpoints.

## Technology Stack

| Category             | Technology          |
| -------------------- | ------------------- |
| Frontend             | React.js            |
| Programming Language | JavaScript          |
| Backend              | Node.js, Express.js |
| Database             | MongoDB             |
| Styling              | Tailwind CSS, CSS3  |
| API Architecture     | REST API            |
| Version Control      | Git and GitHub      |

## Project structure

<!-- BEGIN AUTO-GENERATED TREE -->
```text
Timely/
├── .postman/
│   └── resources.yaml
├── client/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── src/
│   │   ├── assets/
│   │   │   ├── hero.png
│   │   │   ├── react.svg
│   │   │   └── vite.svg
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   │   ├── SolverReportPanel.jsx
│   │   │   │   └── TimetableViewer.jsx
│   │   │   ├── faculty/
│   │   │   │   └── FacultyConstraintForm.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── Navigation.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── TimetableGrid.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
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
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   │   └── Auth.css
│   │   ├── utils/
│   │   │   ├── samplePreviewOutput.js
│   │   │   ├── timetableSolver.js
│   │   │   └── timetableStore.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── eslint.config.js
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   └── vite.config.js
├── postman/
│   ├── collections/
│   │   └── Performance Test Sample Collection/
│   │       ├── .resources/
│   │       │   └── definition.yaml
│   │       └── .request.yaml
│   ├── environments/
│   │   └── New Environment.environment.yaml
│   └── globals/
│       └── workspace.globals.yaml
├── server/
│   ├── .postman/
│   │   └── resources.yaml
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── announcementController.js
│   │   ├── authController.js
│   │   ├── profileController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorHandler.js
│   │   └── roleMiddleware.js
│   ├── models/
│   │   ├── admin.js
│   │   ├── Announcement.js
│   │   ├── counter.js
│   │   ├── faculty.js
│   │   ├── Profile.js
│   │   ├── student.js
│   │   └── user.js
│   ├── postman/
│   │   ├── collections/
│   │   │   └── Timely Postman API/
│   │   │       ├── .resources/
│   │   │       │   └── definition.yaml
│   │   │       └── Register.request.yaml
│   │   ├── environments/
│   │   │   └── New Environment.environment.yaml
│   │   └── globals/
│   │       └── workspace.globals.yaml
│   ├── routes/
│   │   ├── announcementRoute.js
│   │   ├── authRoute.js
│   │   ├── facultyRoute.js
│   │   ├── profileRoute.js
│   │   ├── routes.js
│   │   ├── timetableApiRoute.js
│   │   ├── timetableGeneratorRoute.js
│   │   ├── timetableRoute.js
│   │   └── userRoute.js
│   ├── services/
│   │   ├── authService.js
│   │   ├── idService.js
│   │   └── validationService.js
│   ├── app.js
│   ├── eslint.config.js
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

Ensure the following software is installed before setting up Timely:
Install:

- **Node.js** – JavaScript runtime environment.
- **npm** – Package manager for installing dependencies.
- **MongoDB** – Database server. Alternatively, use MongoDB Atlas for cloud database hosting.
- **Git** – Version control system.

**Recommended tools:**

- Visual Studio Code – Code editor.
- MongoDB Compass – Graphical interface for managing MongoDB databases.
- Postman – For testing REST API endpoints.

### 2. Clone the repository

```bash
git clone https://github.com/MANAN-8017/Timely
cd Timely
```

### 3. Install dependencies

```bash
git clone https://github.com/MANAN-8017/Timely
cd Timely

npm install

cd client
npm install

cd ../server
npm install

cd ..
npm run dev
```

### 4. Configure environment variables

Create a `.env` file in the backend root. The exact required database variables depend on `src/config/database.js`.

Example:

```env
PORT=8000
NODE_ENV=development
API_VERSION=1.0.0
FRONTEND_URL=http://localhost:5173
MONGO_URI=mongodb://localhost:27017/Timely
```

### 5. Start the server

```bash
npm run dev
```

The server initializes the database before listening for requests. The default port is `8000`, unless `PORT` is set.

## API overview

The following route prefixes are mounted by the backend entry point:

| Area                       | Method / path                            |
| -------------------------- | ---------------------------------------- |
| Health                     | `GET /api/health`                      |
| Authentication             | `/api/auth`                            |
| Attendance                 | `/api/attendance`                      |
| Announcements              | `/api/announcement`                    |
| Profiles                   | `/api/profile`                         |
| Timetable                  | `/api/timetable`                       |
| Timetable API              | `/api/timetableApi`                    |
| Timetable generator        | `/api/timetableGenerator`              |
| Users                      | `/api/users`                           |
| Dashboard statistics       | `GET /api/dashboard/stats`             |
| Branch / semester metadata | `GET /api/metadata/branches-semesters` |

The exact methods and endpoint paths under each router are defined in the corresponding files in `src/routes/`.

## API Routes

<!-- BEGIN AUTO-GENERATED ROUTES -->
| Method | Endpoint | Source |
|---|---|---|
| `GET` | `/` | `server/app.js` |
| `GET` | `/api/announcements` | `server/routes/announcementRoute.js` |
| `POST` | `/api/announcements` | `server/routes/announcementRoute.js` |
| `DELETE` | `/api/announcements/:id` | `server/routes/announcementRoute.js` |
| `GET` | `/api/announcements/:id` | `server/routes/announcementRoute.js` |
| `PUT` | `/api/announcements/:id` | `server/routes/announcementRoute.js` |
| `GET` | `/api/announcements/test` | `server/routes/announcementRoute.js` |
| `GET` | `/api/announcements/type/:type` | `server/routes/announcementRoute.js` |
| `POST` | `/api/auth/login` | `server/routes/authRoute.js` |
| `GET` | `/api/auth/me` | `server/routes/authRoute.js` |
| `POST` | `/api/auth/register` | `server/routes/authRoute.js` |
| `GET` | `/api/faculty/announcements` | `server/routes/facultyRoute.js` |
| `POST` | `/api/faculty/announcements` | `server/routes/facultyRoute.js` |
| `DELETE` | `/api/faculty/announcements/:id` | `server/routes/facultyRoute.js` |
| `PUT` | `/api/faculty/announcements/:id` | `server/routes/facultyRoute.js` |
| `GET` | `/api/faculty/by-department` | `server/routes/facultyRoute.js` |
| `GET` | `/api/faculty/departments` | `server/routes/facultyRoute.js` |
| `GET` | `/api/faculty/profile` | `server/routes/facultyRoute.js` |
| `PUT` | `/api/faculty/profile` | `server/routes/facultyRoute.js` |
| `GET` | `/api/profile/me` | `server/routes/profileRoute.js` |
| `PUT` | `/api/profile/me` | `server/routes/profileRoute.js` |
| `GET` | `/api/users` | `server/routes/userRoute.js` |
| `DELETE` | `/api/users/:id` | `server/routes/userRoute.js` |
| `GET` | `/api/users/:id` | `server/routes/userRoute.js` |
| `PUT` | `/api/users/:id` | `server/routes/userRoute.js` |
| `POST` | `/api/users/create` | `server/routes/userRoute.js` |
<!-- END AUTO-GENERATED ROUTES -->

### Health check

After starting the server, open:

```text
http://localhost:8000/api/health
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
