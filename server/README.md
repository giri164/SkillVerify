# SkillVerify API

Node.js/Express + MongoDB API for SkillVerify.

## Setup

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI`.
3. Set `CERTIFICATE_SECRET` to a long random string (required in production).
4. Set `FIREBASE_PROJECT_ID`.
5. Set `GEMINI_API_KEY` when available.
6. Run `npm install` and `npm run dev`.

Firebase ID tokens from the frontend are verified directly against Google's RS256 secure-token certificates. The first account whose email equals `ADMIN_EMAIL` is assigned the admin role. A custom claim `role: admin` is also accepted. Client accounts are created from the selected role; other accounts default to freelancer. The `ADMIN_EMAIL` account must have a verified email (Google sign-in is verified).

`POST /api/code/run` uses public Judge0 CE by default. Add `JUDGE0_API_KEY` for hosted/rate-limited Judge0.

The API includes profile, portfolio, skills, assessment submission, Gemini analysis, Judge0 execution, client search, certificate hash issuance, and admin analytics/user/question endpoints.
