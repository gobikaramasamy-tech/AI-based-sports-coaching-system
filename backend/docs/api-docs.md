# Sports Coaching Backend API

## Authentication
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/profile
- PUT /api/auth/profile

## Video and Analysis
- POST /api/videos/upload
- POST /api/analysis/analyze

## Recovery
- POST /api/recovery
- GET /api/recovery

## Dashboard
- GET /api/dashboard

## Progress Tracking
- POST /api/progress
- GET /api/progress

## Notifications
- GET /api/notifications
- PUT /api/notifications/:id/read

All endpoints require a Bearer JWT token except registration and login.
