# MIC Darul Irshad Academy · 30th Anniversary Registration

React (Vite) + Express + MongoDB. Public page: `/`  Admin panel: `/admin`

## Run on your computer
Needs Node.js 22.12+ and MongoDB (local, or a free MongoDB Atlas cluster).

    npm run install-all
    cp server/.env.example server/.env     # set MONGODB_URI and ADMIN_KEY
    npm run build
    npm start                              # http://localhost:5000

For development: `npm run dev --prefix server` and `npm run dev --prefix client` in two terminals.

## Put it online (example: Render + MongoDB Atlas)
1. In Atlas, create a free cluster and a database user, allow your server's access
   under Network Access, and copy the connection string (add `/mic30` as the database name).
2. Push this folder to GitHub and create a Render "Web Service" from it.
3. Build command: `npm run install-all && npm run build`   Start command: `npm start`
4. Environment variables: `MONGODB_URI`, `ADMIN_KEY`, `TRUST_PROXY=1`, `NODE_VERSION=22`
   (do not set the install to production-only; the build needs Vite).
5. Open the site, register a test entry, check it in `/admin`, then delete it.

Free hosting may sleep when idle, so the first visit can be slow.

## Admin panel
Head count, registrations, places, transport headcount; filter by place; search;
grid or table view; delete; CSV download of the filtered list. Refreshes every 20 seconds.

## Editing
Programmes, guests, dates and place suggestions: `client/src/content.js`
Place spellings that are counted together: `server/src/places.js`
Registration closing time: `REG_CLOSES` in `server/.env`

## Tests
`npm test` checks the API with an in-memory stand-in for the database, and the Mongoose
schema rules. It has not been run against a real MongoDB server.
"# mic30" 
"# mic30" 
