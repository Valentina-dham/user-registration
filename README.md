# Account signup

A registration and sign-in app. The Angular 19 screens talk to a Node server that stores accounts in Postgres on Cursor hosting. Locally it uses PGlite, so you do not need Neon or Render.

The Java 8 Spring Boot API remains in `backend/` for local Maven work. The live Cursor app does not run that JAR.

## Run locally

From this folder:

```powershell
npm install
cd frontend
npm install
npm run build
cd ..
npm start
```

Open http://localhost:3000.

On this machine, accounts are stored in a local PGlite database (`.pglite/`). On Cursor hosting they are stored in the app's Postgres database.

## Java API (optional)

```powershell
$env:Path = "$HOME\apache-maven-3.9.11\bin;$env:Path"
cd backend
mvn test
mvn spring-boot:run "-Dspring-boot.run.profiles=h2"
```

Then in another terminal, `cd frontend` and `npm start` for http://localhost:4200.

## Portfolio

The static portfolio is in `portfolio/`. Open `portfolio/index.html` in a browser.
