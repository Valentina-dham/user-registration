# user-registration

A registration and sign-in app: Java 8 / Spring Boot 2.7 backend and Angular 19 frontend.

The same GitHub repository also contains a static portfolio at the root (`index.html`). That page is separate from the registration app.

## Layout

- `backend/` — Spring Boot API, session login, PostgreSQL (H2 for local tests)
- `frontend/` — Angular 19 screens for register, sign in, and account
- `Dockerfile` — builds both and runs them as one service

## Run locally (Windows, PowerShell)

You do not need Python. You do need Node.js, Temurin JDK 8, and Maven.

**Terminal 1 — API**

```powershell
$env:Path = "$HOME\apache-maven-3.9.11\bin;$env:Path"
cd C:\Users\USER-PC\Downloads\user-registration\user-registration\backend
mvn spring-boot:run -Dspring-boot.run.profiles=h2
```

**Terminal 2 — Angular**

```powershell
cd C:\Users\USER-PC\Downloads\user-registration\user-registration\frontend
npm install
npm start
```

Open http://localhost:4200. The Angular proxy sends `/api` to the backend on port 8080.

## Tests

```powershell
$env:Path = "$HOME\apache-maven-3.9.11\bin;$env:Path"
cd C:\Users\USER-PC\Downloads\user-registration\user-registration\backend
mvn test
```

```powershell
cd C:\Users\USER-PC\Downloads\user-registration\user-registration\frontend
npm run build
```

## Publish (Render + Neon)

1. Create a free Neon PostgreSQL database.
2. Convert the Neon URI to `jdbc:postgresql://HOST/DATABASE?sslmode=require`. Do not put the password in that URL.
3. Create a Render Web Service from this repository, language Docker, free plan.
4. Set environment variables: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `COOKIE_SECURE=true`.
5. After it starts, check register, a duplicate email, a wrong password, sign in, refresh `/account`, and sign out.

## Portfolio

Open `index.html` in a browser. No server is required.
