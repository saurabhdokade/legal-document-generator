# Legal Document Generator (React + Express + MySQL)

## Setup
1. Install Node.js and MySQL.
2. Run `database/legal_documents.sql` in MySQL Workbench.
3. In `backend`, run `npm install`, copy `.env.example` to `.env`, update DB credentials, then run `npm run dev`.
4. In `frontend`, run `npm install` then `npm start`.
5. Open http://localhost:3000.

Backend runs at http://localhost:5000.

## Notes
- This is an internship-task MVP, not a legally validated document product.
- The generated Board Resolution and EGM Notice are sample drafts. Have the exact agenda, statutory wording, notice period, explanatory statement, quorum, approvals and filing requirements reviewed by a qualified company secretary/legal professional before real use.
- CIN and DIN validation is basic; add production-grade validation, authentication, audit logs and authorization before deployment.
