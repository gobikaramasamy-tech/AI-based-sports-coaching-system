# AI-Based Sports Coaching System

## Run the full project

### Option 1: Start everything with PowerShell
Run:
```powershell
powershell -ExecutionPolicy Bypass -File .\start-all.ps1
```

### Option 2: Start manually
Frontend:
```bash
cd "c:/Users/HP/OneDrive/Desktop/ai based"
npm run dev -- --host 0.0.0.0 --port 3000
```

Backend:
```bash
cd "c:/Users/HP/OneDrive/Desktop/ai based/backend"
npm start
```

### Use a real MongoDB database
The backend will now attempt to connect to a real MongoDB instance first.

- If you have MongoDB installed locally, use the default URI:
  `mongodb://127.0.0.1:27017/sports-coach`
- To use a different MongoDB server, set `MONGO_URI` in `backend/.env`.

Example `backend/.env`:
```text
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/sports-coach
JWT_SECRET=sports-secret-key
CORS_ORIGIN=http://localhost:3000,http://localhost:3001,http://localhost:5173,http://127.0.0.1:3000,http://127.0.0.1:3001,http://127.0.0.1:5173
```

If MongoDB is not available, the backend will fall back to an in-memory DB for development only.

## Open in Chrome
- Frontend: http://localhost:3000
- Backend health: http://localhost:5000/api/health
- API docs: http://localhost:5000/api/docs
