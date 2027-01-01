# ReadyNestCorp Corporate App

A corporate website with an attendance and leave system, built for the Winter Internship 2026-27 Week 2 task (Full Stack Development).

> This is an independently designed project using the ReadyNestCorp brand name. It is not an official ReadyNestCorp website.

## Features

- Responsive pages: Home, About, Services, Careers and Contact
- Scroll animations, mobile menu and active-page highlighting
- Contact and internship application forms saved to the database
- Admin and employee sign-in
- **Employee:** check in, check out, apply for leave and track its status
- **Admin:** add employees, view attendance, approve or reject leave, and read enquiries and applications
- Links to [WorkSphere](https://worksphere-frontend-beta.vercel.app/) for projects, tasks and teams (separate login)

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, vanilla JavaScript |
| Backend | Django, Django REST Framework |
| Database | Supabase (PostgreSQL), `readynest` schema |
| Authentication | DRF token authentication |

## Project structure

```
readynest/
├── README.md
├── frontend/
│   ├── index.html, about.html, services.html
│   ├── careers.html, contact.html, portal.html
│   ├── css/style.css
│   └── js/ (config.js, script.js, portal.js)
└── backend/
    ├── manage.py
    ├── requirements.txt
    ├── .env.example
    ├── config/ (settings.py, urls.py, wsgi.py)
    └── portal/ (models.py, serializers.py, views.py, admin.py, migrations/)
```

## Setup

You need Python 3.10 or later, a Supabase project and VS Code with the Live Server extension.

### 1. Database

Run this once in the Supabase SQL Editor, using your own password:

This keeps the project's tables separate from other tables in the same database.

### 2. Environment variables

Copy `backend/.env.example` to `backend/.env` and set:

| Variable | Value |
|---|---|
| `SECRET_KEY` | A long random string |
| `DEBUG` | `True` for local development only |
| `DATABASE_URL` | Supabase Session pooler string, with user `readynest_app.<project-ref>` |
| `ALLOWED_HOSTS` | `127.0.0.1,localhost` |
| `CORS_ORIGINS` | `http://127.0.0.1:5500,http://localhost:5500` |

Never commit `.env` to Git.

### 3. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

The API runs at `http://127.0.0.1:8000/api`.

### 4. Frontend

Open `frontend/index.html` with Live Server. The API address is set in `frontend/js/config.js`.

## API endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/login/` | Public | Sign in and get a token |
| POST | `/api/logout/` | Signed in | Delete the token |
| GET | `/api/attendance/` | Signed in | List records (employees see their own) |
| POST | `/api/attendance/check_in/` | Signed in | Check in |
| POST | `/api/attendance/check_out/` | Signed in | Check out |
| GET, POST | `/api/leaves/` | Signed in | List or request leave |
| POST | `/api/leaves/{id}/decide/` | Admin | Approve or reject |
| GET, POST | `/api/employees/` | Admin | List or add employees |
| POST | `/api/enquiries/` | Public | Submit a form |
| GET | `/api/enquiries/` | Admin | View submissions |

Send the token as `Authorization: Token <token>`.

## Database tables

| Table | Stores |
|---|---|
| `auth_user` | Admin and employee accounts |
| `portal_attendance` | One record per employee per day |
| `portal_leave` | Leave requests and their status |
| `portal_enquiry` | Contact enquiries and applications |

## Current limitations

- WorkSphere and this app do not share user accounts.
- Application forms accept a resume or portfolio link, not file uploads.
- Admins can add employees from the website. Editing or removing them is done in Django admin at `http://127.0.0.1:8000/admin/`.
- The setup above is for local use. Production needs `DEBUG=False`, the deployed addresses in `ALLOWED_HOSTS`, `CORS_ORIGINS` and `config.js`, and static file hosting for Django admin.