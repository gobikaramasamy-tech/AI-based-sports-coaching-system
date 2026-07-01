# Sports Coaching Backend

## Install

```bash
cd backend
npm install
cp .env.example .env
npm start
```

## Main endpoints

- Register: POST /api/auth/register
- Login: POST /api/auth/login
- Profile: GET/PUT /api/auth/profile
- Upload video: POST /api/videos/upload
- Analyze video: POST /api/analysis/analyze
- Recovery status: POST/GET /api/recovery
- Dashboard: GET /api/dashboard
- Progress reports: POST/GET /api/progress
- Notifications: GET /api/notifications

The API documentation is available at GET /api/docs.
