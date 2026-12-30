# SkillVerify – Freelancer Skill Verification Platform

SkillVerify is a full-stack web application designed to verify freelancers' technical skills through online assessments, coding challenges and practical assignments. It helps freelancers demonstrate their abilities through verified scores and certificates, while enabling clients to discover and compare skilled professionals.

The platform provides three role-based dashboards: **Freelancer, Client and Admin**.

## Key Features

### 1. Freelancer Dashboard
- Create and manage a professional profile.
- Add education, experience, technical skills and certifications.
- Upload portfolio projects and work samples.
- Select skills for verification, including Python, Java, React.js, Node.js, SQL and UI/UX Design.
- Take assessments containing multiple-choice, theory, coding and practical questions.
- View skill scores, proficiency levels and verification status.
- Receive skill reports with strengths, weaknesses and recommendations.
- Download skill verification certificates.
- Track assessment attempts and verification history.

### 2. Client Dashboard
- Search and discover verified freelancers.
- Filter freelancers by skill, experience, score and proficiency level.
- View freelancer profiles, verified skills, certificates and portfolio projects.
- Compare multiple freelancers side by side.
- Save freelancers to a shortlist.
- Manage client account settings.

### 3. Admin Dashboard
- View platform statistics and analytics.
- Manage freelancer and client accounts.
- Manage available technical skills.
- Create and manage assessment configurations.
- Add, edit and manage assessment questions.
- Manage certificates.
- Monitor assessment completion and skill performance.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Routing | React Router |
| UI Icons | Lucide React |
| Authentication | Firebase Authentication |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| AI Analysis | Google Gemini API |
| Code Execution | Judge0 CE |
| File Uploads | Multer |

## Project Structure

```text
SkillVerify/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── pages/
│   │   ├── api.js
│   │   ├── firebase.js
│   │   └── main.jsx
│   │
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   └── README.md
│
└── .gitignore
```

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js and npm
- MongoDB (local installation or MongoDB Atlas)
- Visual Studio Code
- A Firebase project

### Step 1: Clone the Repository

```bash
git clone https://github.com/giri164/SkillVerify.git
cd SkillVerify
```

### Step 2: Configure Firebase

1. Create or open your Firebase project.
2. Enable Email/Password and Google Authentication providers.
3. Configure the
