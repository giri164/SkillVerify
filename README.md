# SkillVerify – Freelancer Skill Verification Platform

**Prove Your Skills. Get Hired With Trust.**

SkillVerify is a full-stack web application designed to verify freelancers' technical skills through online assessments, coding challenges, and practical assignments.

The platform helps freelancers demonstrate their technical abilities through verified skill scores, proficiency levels, and certificates. It also enables clients and recruiters to discover, evaluate, and compare skilled freelancers before hiring.

SkillVerify provides three role-based dashboards: **Freelancer, Client, and Admin**.

---

## Table of Contents

1. About the Project
2. Key Features
3. User Roles
4. Technology Stack
5. Project Structure
6. Installation and Setup
7. Firebase Configuration
8. MongoDB Configuration
9. Running the Application
10. Assessment and Scoring System
11. API Endpoints
12. Security Features
13. Future Enhancements
14. Project Objective

---

## 1. About the Project

Finding skilled and reliable freelancers can be challenging for clients because traditional portfolios and self-reported skills do not always demonstrate actual technical ability.

SkillVerify addresses this problem by providing a structured skill verification platform where freelancers can take assessments and receive performance-based scores.

Clients can search for freelancers based on their verified skills, experience, scores, and proficiency levels. Administrators manage users, assessments, questions, certificates, and platform analytics.

---

## 2. Key Features

### A. Freelancer Dashboard

The Freelancer Dashboard allows users to manage their professional profiles and demonstrate their technical skills.

Features:

- User registration, login, and password reset.
- Personalized freelancer dashboard.
- Profile management.
- Education and experience details.
- Technical skills and certifications.
- Portfolio project management.
- GitHub and portfolio links.
- Work sample uploads.
- Skill selection and verification.
- Multiple-choice assessments.
- Theory-based questions.
- Coding challenges.
- Practical assignments.
- Assessment results and skill reports.
- Proficiency level classification.
- Verified skill badges.
- Downloadable and printable certificates.
- Assessment history.
- Personalized learning recommendations.

### B. Client Dashboard

The Client Dashboard helps recruiters and organizations identify suitable freelancers.

Features:

- Search verified freelancers.
- Filter by technical skills.
- Filter by proficiency level.
- Filter by minimum assessment score.
- Filter by professional experience.
- View detailed freelancer profiles.
- View verified skills and assessment scores.
- View certificates and portfolio projects.
- Compare multiple freelancers side by side.
- Save freelancers to a shortlist.
- Manage client account settings.

### C. Admin Dashboard

The Admin Dashboard provides platform management and monitoring capabilities.

Features:

- Admin overview dashboard.
- Total registered users.
- Completed assessment statistics.
- Average assessment scores.
- Verified skill statistics.
- User management.
- Freelancer and client account management.
- Skill catalog management.
- Assessment configuration.
- Question bank management.
- Certificate management.
- Platform analytics.
- User status management.
- Assessment performance monitoring.

---

## 3. User Roles

| Role | Responsibilities |
|---|---|
| Freelancer | Creates a profile, builds a portfolio, takes assessments, and receives scores and certificates. |
| Client / Recruiter | Searches, views, and compares verified freelancers. |
| Admin | Manages users, skills, assessments, questions, certificates, and analytics. |

Each role has its own dashboard and access permissions.

---

## 4. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, Vite |
| UI and Styling | CSS |
| Icons | Lucide React |
| Routing | React Router |
| Authentication | Firebase Authentication |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| AI Analysis | Google Gemini API |
| Code Execution | Judge0 |
| File Uploads | Multer |
| API Communication | Fetch API, REST APIs |

---

## 5. Project Structure

```text
SkillVerify/
│
├── client/
│   ├── public/
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppShell.jsx
│   │   │   ├── Shared.jsx
│   │   │   └── Sidebar.jsx
│   │   │
│   │   ├── context/
│   │   │   └── AppContext.jsx
│   │   │
│   │   ├── data/
│   │   │   └── mockData.js
│   │   │
│   │   ├── pages/
│   │   │   ├── AdminPages.jsx
│   │   │   ├── ClientPages.jsx
│   │   │   ├── FreelancerPages.jsx
│   │   │   └── PublicPages.jsx
│   │   │
│   │   ├── api.js
│   │   ├── firebase.js
│   │   ├── main.jsx
│   │   └── styles.css
│   │
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── uploads/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   └── README.md
│
├── .gitignore
│
└── README.md
```

---

## 6. Installation and Setup

### Prerequisites

Install the following software before running the application:

- Node.js and npm
- MongoDB or MongoDB Atlas
- Visual Studio Code
- A Firebase account and Firebase project
- Git (for cloning the repository)

### Step 1: Clone the Repository

```bash
git clone https://github.com/giri164/SkillVerify.git
```

Navigate into the project folder:

```bash
cd SkillVerify
```

### Step 2: Install Frontend Dependencies

Open a terminal inside the `client` folder:

```bash
cd client
npm install
```

### Step 3: Install Backend Dependencies

Open another terminal in the project root and navigate to the server folder:

```bash
cd server
npm install
```

---

## 7. Firebase Configuration

SkillVerify uses Firebase Authentication for user authentication.

### Setup Instructions

1. Create a Firebase project in the Firebase Console.
2. Register a Web App inside your Firebase project.
3. Enable Email/Password authentication.
4. Enable Google authentication if Google sign-in is required.
5. Configure the authorised domains, including `localhost` for development.
6. Copy your Firebase Web App configuration.

The frontend Firebase configuration is located at:

```text
client/src/firebase.js
```

Update the Firebase configuration in that file if you are using a different Firebase project.

The backend also requires the same Firebase project ID to verify Firebase ID tokens.

In `server/.env`, configure:

```env
FIREBASE_PROJECT_ID=your-firebase-project-id
```

The Firebase project ID must match the project used by the frontend.

### Admin Account Configuration

Set the verified administrator email in the backend environment:

```env
ADMIN_EMAIL=your-admin-email@example.com
```

The backend assigns the admin role to a newly registered user whose verified email matches this configured address. An authorised Firebase custom claim with `role: admin` is also supported.

Admin access must not be granted through an unrestricted public registration option.

---

## 8. MongoDB Configuration

SkillVerify uses MongoDB to store application information.

You can use either:

- Local MongoDB.
- MongoDB Atlas.

### Local MongoDB

Start your MongoDB service and configure the backend environment:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/skillverify
```

### MongoDB Atlas

Create a MongoDB Atlas cluster, configure an authorised database user and network access, and copy your connection string.

Example:

```env
MONGODB_URI=mongodb+srv://username:password@cluster-url/skillverify
```

Replace the placeholders with your actual connection details. Do not upload database credentials to GitHub.

The backend connects to MongoDB through Mongoose and initializes the skill catalog and assessment question data when it starts.

---

## 9. Running the Application

SkillVerify requires the frontend and backend to run in separate terminals.

### Backend Configuration

Inside the `server` folder, create a `.env` file by copying `.env.example`.

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

For Linux, macOS, or WSL:

```bash
cp .env.example .env
```

Configure the environment variables:

```env
PORT=4000
CLIENT_URL=http://localhost:5173

MONGODB_URI=mongodb://127.0.0.1:27017/skillverify

FIREBASE_PROJECT_ID=your-firebase-project-id

GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-2.5-flash

JUDGE0_URL=https://ce.judge0.com
JUDGE0_API_KEY=

ADMIN_EMAIL=your-admin-email@example.com

CERTIFICATE_SECRET=replace-with-a-long-random-secret
```

Notes:

- Use the same Firebase project ID configured in the frontend.
- A Gemini API key is optional; AI analysis is unavailable without it.
- A Judge0 API key is optional when using the configured public Judge0 service, subject to its availability and limits.
- Use a strong, unique certificate secret, especially in production.

Start the backend:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:4000
```

### Check Backend Status

Open the following URL in your browser:

```text
http://localhost:4000/api/health
```

Expected response:

```json
{
  "ok": true
}
```

### Frontend Configuration

Open another terminal inside the `client` folder.

Create a `.env` file from `.env.example`:

```bash
cp .env.example .env
```

Configure:

```env
VITE_API_URL=http://localhost:4000/api
```

Start the frontend:

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

### Production Build

To create a production frontend build:

```bash
cd client
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

To start the backend without development watch mode:

```bash
cd server
npm start
```

---

## 10. Assessment and Scoring System

SkillVerify evaluates freelancers using four assessment types:

1. Multiple-choice questions.
2. Theory questions.
3. Coding challenges.
4. Practical assignments.

### Skill Score Calculation

The project scoring model uses the following weights:

| Assessment Component | Weight |
|---|---:|
| Multiple Choice and Theory | 30% |
| Coding Challenges | 40% |
| Practical Task | 30% |
| **Total** | **100%** |

The server calculates the final score based on submitted assessment results.

### Proficiency Levels

| Score Range | Proficiency Level |
|---|---|
| 0–49 | Beginner |
| 50–69 | Intermediate |
| 70–84 | Advanced |
| 85–100 | Expert |

### Verification Criteria

- A verified badge is awarded for a score of 70 or above.
- A certificate is issued for a successfully verified assessment.
- The default retake waiting period is 14 days.
- Assessment results and certificate references are stored in MongoDB.

---

## 11. API Endpoints

The backend exposes REST API endpoints under:

```text
http://localhost:4000/api
```

### Authentication and User Profile

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Check API health |
| POST | `/auth/me` | Verify authenticated user and retrieve role |
| GET | `/profile` | Retrieve freelancer profile |
| PUT | `/profile` | Update freelancer profile |

### Portfolio and Uploads

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/portfolio` | Retrieve portfolio projects |
| POST | `/portfolio` | Add a portfolio project |
| DELETE | `/portfolio/:id` | Delete a portfolio project |
| POST | `/uploads/work-sample` | Upload a work sample |
| POST | `/uploads/assessment` | Upload an assessment ZIP |

### Skills and Assessments

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/skills` | Retrieve freelancer skills |
| GET | `/assessments` | Retrieve active questions |
| GET | `/assessments/:skill` | Retrieve a skill assessment |
| GET | `/history` | Retrieve assessment history |
| POST | `/assessments/:skill/submit` | Submit and evaluate an assessment |
| POST | `/code/test` | Run configured coding test cases |
| POST | `/code/run` | Execute submitted code through Judge0 |

### Certificates

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/certificates/:id/verify` | Verify a certificate ID |

### Client

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/client/freelancers` | Search and retrieve freelancer profiles |
| GET | `/client/freelancers/:uid` | Retrieve an individual freelancer profile |
| GET | `/client/settings` | Retrieve client settings |
| PUT | `/client/settings` | Update client settings |

### Admin

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/admin/users` | Retrieve users |
| PATCH | `/admin/users/:uid` | Update user role or status |
| GET | `/admin/questions` | Retrieve question bank |
| POST | `/admin/questions` | Add a question |
| DELETE | `/admin/questions/:id` | Delete a question |
| GET | `/admin/skills` | Retrieve skill catalog |
| POST | `/admin/skills` | Add a skill |
| DELETE | `/admin/skills/:name` | Delete a skill |
| GET | `/admin/assessments` | Retrieve assessment configurations |
| PATCH | `/admin/assessments/:skill` | Update assessment configuration |
| GET | `/admin/certificates` | Retrieve certificates |
| GET | `/admin/analytics` | Retrieve platform analytics |

Protected endpoints require a valid Firebase ID token. Admin and client endpoints also enforce role-based access.

---

## 12. Security Features

The backend includes the following security-related mechanisms:

- Firebase ID token verification.
- Role-based API authorisation.
- Account suspension checks.
- Server-side assessment scoring.
- Retake waiting-period enforcement.
- Hidden coding test cases.
- File upload type and size restrictions.
- Unique certificate IDs.
- Certificate integrity verification using cryptographic hashes.
- Environment-based configuration for server credentials.

Submitted code is sent to the configured Judge0 service rather than being directly evaluated inside the frontend.

Production deployment should additionally use HTTPS, secure rate limits, appropriate sandbox restrictions, database backups, monitoring, and security testing.

---

## 13. Future Enhancements

- More technical skills and programming languages.
- Advanced AI-based skill recommendations.
- Improved assessment analytics and reporting.
- Advanced freelancer matching.
- Enhanced certificate verification.
- More comprehensive portfolio management.
- Additional assessment types.
- Improved accessibility.
- Scalable cloud deployment.
- Automated application testing.

---

## 14. Project Objective

The main objective of SkillVerify is to create a trusted and transparent environment where freelancers can demonstrate their actual technical abilities and clients can make more informed hiring decisions.

By combining technical assessments, practical challenges, AI-assisted analysis, verified badges, and certificates, SkillVerify aims to bridge the trust gap between freelancers and recruiters.

---

## Project Information

**Project Name:** SkillVerify – Freelancer Skill Verification Platform

**Project Type:** Full-Stack Web Application

**Main User Roles:** Freelancer, Client, Admin

**Frontend:** React.js and Vite

**Backend:** Node.js and Express.js

**Database:** MongoDB

**Authentication:** Firebase Authentication

**AI Integration:** Google Gemini API

**Code Execution:** Judge0

**GitHub Repository:** https://github.com/giri164/SkillVerify

---

**SkillVerify – Prove Your Skills. Get Hired With Trust.**
