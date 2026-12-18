
# IJ-Development-GitRepo

# Indian Jugaad

Minimal centralized dashboard and admin registry for separately deployed Jugaad tools.

## Local Setup
1. `cd server && npm install && cp .env.example .env`
2. Configure `MONGO_URI` and `JWT_SECRET`, then run `node src/scripts/seedAdmin.js`
3. Start API: `npm run dev`
4. `cd client && npm install && npm run dev`