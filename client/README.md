# SkillVerify — Complete Frontend

This project is the **frontend folder named `client`**. It contains all three role-based dashboards shown in the uploaded screen design PDF:

- Freelancer dashboard
- Client / recruiter dashboard
- Admin dashboard

Built with React, Vite, React Router and Lucide icons.

## 1. Run the project

Open a terminal inside the `client` folder (the folder that contains `package.json`) and run:

```bash
npm install
npm run dev
```

Open the Vite URL printed in the terminal, usually `http://localhost:5173`.

To check the production build:

```bash
npm run build
```

## 2. Demo login and dashboards

Open `/login`, choose a role and enter any valid-looking email and password (at least 6 characters).

- Freelancer: profile, portfolio, skills, assessments, reports, certificates and history.
- Client: search/filter freelancers, view profiles, compare up to three and shortlist.
- Admin: overview, users, skills, assessments, questions, certificates and analytics.

After login, use the role selector at the bottom of the left sidebar to switch between the three demo views. Admin is selectable for demonstration only; production admin accounts must be provisioned securely.

## 3. Included frontend interactions

- Forms for account demo, profile edits, portfolio project addition and client settings.
- Search and filters for freelancer discovery.
- Compare up to three freelancer cards.
- Shortlist saved in browser localStorage.
- Skill catalog selection.
- Assessment tabs for MCQ, theory, coding and practical tasks.
- MCQ answer selection, theory text area, code editor text area and test-case UI.
- Assessment demo score calculation using 30% MCQ/theory, 40% coding and 30% practical weighting.
- Result level: Beginner 0–49, Intermediate 50–69, Advanced 70–84, Expert 85–100.
- Verified badge threshold: 70.
- Certificate print-to-PDF interface.
- Admin demo CRUD for skill and question entries and user status toggles.
- Responsive layouts for desktop, tablet and small screens.

## 4. Important backend integration boundaries

This is a frontend demo with sample data and browser localStorage. It does **not** provide production authentication, persistent database writes, AI evaluation, actual code execution, sandbox isolation, certificate signing, server-side timers, audit logs, or 99.5% uptime.

The code runner's Run button only demonstrates the test-case UI; never execute untrusted submitted code directly in the browser or server process. Your backend teammate should connect a sandboxed code execution service with CPU/memory/time/network restrictions.

Suggested API contracts (confirm exact names and response shapes with the backend developer):

- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `POST /auth/password-reset`
- `GET/PATCH /freelancer/profile`
- `GET/POST/DELETE /freelancer/portfolio`
- `GET/POST /freelancer/skills`
- `GET /assessments`, `GET /assessments/:id`
- `POST /assessments/:id/answers`, `POST /assessments/:id/code`
- `POST /assessments/:id/practical-submission`
- `GET /freelancer/reports`, `GET /freelancer/certificates`, `GET /freelancer/history`
- `GET /client/freelancers`, `GET /client/freelancers/:id`, `POST /client/shortlist`
- `GET/POST/PATCH/DELETE /admin/users`, `/admin/skills`, `/admin/questions`, `/admin/assessments`, `/admin/certificates`
- `GET /admin/analytics`

Frontend role selection is for demo navigation only. Enforce authorisation and access control on every backend request.

## 5. Full-stack API

The `server` folder contains the Express/MongoDB API. Copy `server/.env.example` to `server/.env`, set MongoDB, Firebase Admin credentials and optional Gemini/Judge0 values, then run `npm install` and `npm run dev`.

Set `VITE_API_URL` in `client/.env` when the API is not at `http://localhost:4000/api`.
