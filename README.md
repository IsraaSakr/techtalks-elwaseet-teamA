# elwaseet (الوسيط)

A local services marketplace for Lebanon. Customers post jobs, providers apply, and the payment is held in escrow until the work is confirmed.

![Java](https://img.shields.io/badge/Java-17-orange.svg)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2-brightgreen.svg)
![React](https://img.shields.io/badge/React-19-61DAFB.svg)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-336791.svg)

## About

**elwaseet** means "the intermediary" in Arabic. Hiring a plumber, tutor or cleaner in Lebanon mostly runs on word of mouth, with no protection if the work or the payment goes wrong. elwaseet sits between the two sides: it holds the money, keeps public reviews, and settles disputes.

Payments are **simulated**. No real money or payment provider is involved.

## Features

**Customers**
- Post jobs with a category, budget, urgency and photos
- Compare applications and accept one, which puts the agreed price in escrow
- Confirm the work and release the payment, then review the provider
- Report a problem with photos if something went wrong
- Browse providers by category, location and rating

**Providers** (they can also post jobs themselves)
- Browse and filter jobs, then apply with a price and a start date
- Mark work as started and completed, and follow each payment
- Build a public page with services, prices, working hours and photos

**Admins**
- See platform numbers: users, jobs, disputes and earnings
- Verify providers, ban and unban users
- Resolve disputes: pay the provider, refund the customer, or split the money

## How escrow works

```mermaid
stateDiagram-v2
    [*] --> COMMITTED: customer accepts an application
    COMMITTED --> IN_PROGRESS: provider starts
    IN_PROGRESS --> COMPLETED: provider finishes
    COMPLETED --> CONFIRMED: customer confirms
    CONFIRMED --> PAID: payment released, minus a 10% platform fee
    COMPLETED --> DISPUTED: customer reports a problem
    DISPUTED --> RESOLVED: admin decides
```

## Tech stack

| Part | Technologies |
|---|---|
| Backend | Java 17, Spring Boot 3.2, Spring Security with JWT, Spring Data JPA (Hibernate), Maven |
| Frontend | React 19, Vite 7, React Router 7, Tailwind CSS 3, Radix UI, Axios |
| Database | PostgreSQL |
| Email | Resend |
| API testing | Postman |

## Getting started

You need **JDK 17 or newer**, **Node.js 20.19 or newer**, and **PostgreSQL**.

### 1. Database

Create an empty database. The backend creates the tables when it first starts.

```sql
CREATE DATABASE elwaseet_db;
```

### 2. Backend

```bash
cd backend
cp src/main/resources/application-example.properties src/main/resources/application.properties
```

Open `application.properties` and fill in your database password, a long random `jwt.secret` (at least 32 characters) and your Resend API key. Git ignores this file, so your secrets stay on your computer.

```bash
./mvnw spring-boot:run
```

It runs on `http://localhost:8080`. If it can't find Java, set the `JAVA_HOME` environment variable to your JDK folder.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The backend only accepts requests from that address. If your backend runs somewhere else, copy `.env.example` to `.env` and change it there.

### 4. Create an account

Register, then enter the 6-digit code. During development the backend also prints the code in its console, so you don't need a working email address.

### 5. Create an admin (optional)

There is no sign-up for admins. Run this in your database with your own email and password, then sign in at `http://localhost:5173/admin/login`:

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO admin_users (email, password_hash, name, is_active, created_at)
VALUES ('you@example.com', crypt('YourPassword', gen_salt('bf', 10)), 'Your Name', true, now());
```

## Project structure

```
backend/src/main/java/com/elwaseet/backend/
├── config/          Security, JWT, CORS, starting categories
├── controller/      REST endpoints
├── dto/             What the API receives and returns
├── entity/          Database tables
├── exception/       Custom errors
├── policy/          Allowed escrow steps
├── postman/         Postman collections for the API
├── repository/      Database queries
├── service/         Business rules
└── specification/   Job search filters

frontend/src/
├── components/      ui/ (buttons, inputs...), shared/ and layout/
├── context/         Who is logged in
├── hooks/           Reusable React logic
├── layouts/         Page frames
├── lib/             api.js (every backend call), constants.js, utils.js
└── pages/           public/, customer/, provider/, admin/ and shared/
```

## API

| Path | What it covers |
|---|---|
| `/auth` | Register, email code, login, admin login, change password |
| `/api/jobs` | Post, browse, update and cancel jobs, manage photos |
| `/api/jobs/{id}/apply`, `/api/applications` | Apply, accept, withdraw |
| `/api/transactions` | Escrow steps and history |
| `/api/reviews` | Write, edit and read reviews |
| `/api/disputes` | Open and appeal disputes |
| `/api/providers` | Browse providers and their public pages |
| `/api/users/me` | Own details, provider page, services, portfolio |
| `/api/categories` | Service categories |
| `/api/admin` | Statistics, users and disputes |

- Except for login, registration, categories and provider pages, requests need an `Authorization: Bearer <token>` header.
- [`frontend/src/lib/api.js`](frontend/src/lib/api.js) lists the calls the app uses, with the data each one expects.
- The [Postman collections](backend/src/main/java/com/elwaseet/backend/postman) have example requests.

## Known limitations

- No in-app notifications yet. Updates go out by email only.
- If a customer never confirms finished work, the payment stays in escrow. Automatic confirmation is written but not switched on.
- Users can appeal a dispute through the API, but there is no page for it, and admins can't answer an appeal yet.
- The "provider must fix the work" dispute decision exists in the API, but not in the admin page, because the payment can't be released afterwards.
- Not deployed yet, and there are no automated tests beyond a basic startup check.

## Team

Started as a team internship project at TechTalk.

| Name | Role | GitHub |
|---|---|---|
| Israa Sakr | Team lead and full-stack | [@IsraaSakr](https://github.com/IsraaSakr) |
| Nour Haffar | Frontend | [@Nourhaffar](https://github.com/Nourhaffar) |
| Mariam El-Jarkas | Backend | [@Mariam-El-Jarkas](https://github.com/Mariam-El-Jarkas) |
| Mazen Naji | Backend | [@Mazennaji](https://github.com/Mazennaji) |
| Nizar | Backend | [@Anynomous-A](https://github.com/Anynomous-A) |
| Jonathan | Backend | [@JohnBZ24](https://github.com/JohnBZ24) |
| Samah Chehade | Backend | [@Samah-Chehade](https://github.com/Samah-Chehade) |

## License

MIT
