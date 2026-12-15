# Stayora

Stayora is a TypeScript MERN marketplace starter: React + Vite, Express, and
MongoDB with Mongoose. It includes guest and host accounts, stay search,
favourites, reservations, booking conflict checks, and host listing/booking
views.

## Project structure

- `backend/src/models`, `backend/src/routes`, and `backend/src/middleware`
  contain the MongoDB models and Express API.
- `frontend/src/pages` contains route-level screens.
- `frontend/src/components` contains reusable interface components and layout.
- `frontend/src/services` contains the API client and session helpers.
- `frontend/src/types` contains shared frontend TypeScript types.
- `frontend/src/App.tsx` maps routes to pages; `frontend/src/main.tsx` mounts
  the React application.

## Run locally

1. Use Node.js 20.19+ or 22.12+ and install each app's dependencies:

   ```sh
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. Create `backend/.env` with:

   ```dotenv
   PORT=5001
   MONGODB_URI=mongodb+srv://<db-user>:<db-password>@<cluster-host>/stayora?retryWrites=true&w=majority
   JWT_SECRET=<a-random-secret-at-least-32-characters-long>
   CLIENT_URL=http://localhost:5173
   ```

   MongoDB Atlas has a free shared-cluster option. Create a database user,
   restrict Network Access to the addresses you need, and use that user's
   credentials in `MONGODB_URI`. Do not commit `.env` or expose database
   credentials in frontend environment variables.

3. In `frontend/.env`, set `VITE_API_URL=http://localhost:5001/api`.
4. Start the API and frontend in separate terminals:

   ```sh
   cd backend && npm run dev
   cd frontend && npm run dev
   ```

## Checks and production builds

```sh
cd backend && npm run typecheck && npm run build
cd frontend && npm run typecheck && npm run build
```

For deployment, build the backend with `npm run build` and start it with
`npm start`; build the frontend with `npm run build` and serve `frontend/dist`
as a static site. Configure `MONGODB_URI`, a strong `JWT_SECRET`, `CLIENT_URL`
(the deployed frontend origin), and `VITE_API_URL` (the deployed API URL ending
in `/api`) in the hosting provider's environment settings. The API health
endpoint is `/api/health`.

The starter stores listing photos on the API filesystem. Many free app-hosting
plans use ephemeral filesystems, so configure persistent storage or move photo
uploads to an object-storage service before relying on uploaded images in
production. MongoDB Atlas free-tier capacity and limits are subject to Atlas'
current terms.
