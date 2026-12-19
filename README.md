# FrontendForAptitude (React + Vite)

React frontend for the Aptitude Test Platform using **React 18**, **Vite**, and **React Router**.

## Run the Frontend

```bash
cd c:\Users\siva\Downloads\FrontendForAptitude
npm install
npm run dev
```

## URLs
- **Students:** `http://localhost:3000/` — clean student-only login (no admin/host link shown)
- **Admin:** `http://localhost:3000/admin` — dedicated Admin login & dashboard (Upload `.docx` / CSV / JSON / Single MCQ, Manage MCQs, Students, Results)
- **Student Lobby:** `/lobby`
- **Live Test:** `/test`
- **Result:** `/result`

Use the **Py** (`:8000`) / **Node** (`:4000`) toggle in the top bar to switch backends.

## Production Build

```bash
npm run build
npm run preview
```
