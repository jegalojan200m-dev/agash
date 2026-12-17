# Authentication & Role-Based Access Control Setup

## Overview
AssetFlow uses **JWT (JSON Web Tokens)** for stateless authentication and role-based permissions.

## Default Seed Credentials
The database comes seeded with two default accounts:

| Role | Email | Password |
|---|---|---|
| **Administrator** | `admin@gmail.com` | `Admin@123` |
| **Asset Manager** | `manager@gmail.com` | `Manager@123` |

## Endpoints

### 1. Login
- **URL**: `POST /auth/login`
- **Body**:
  ```json
  {
    "email": "admin@gmail.com",
    "password": "Admin@123"
  }
  ```
- **Response** (200 OK):
  ```json
  {
    "accessToken": "eyJhbGciOi...",
    "refreshToken": "eyJhbGciOi...",
    "user": {
      "id": "c1f76d40-...",
      "email": "admin@gmail.com",
      "firstName": "System",
      "lastName": "Administrator",
      "role": "ADMIN"
    }
  }
  ```

### 2. Token Refresh
- **URL**: `POST /auth/refresh`
- **Body**:
  ```json
  {
    "refreshToken": "eyJhbGciOi..."
  }
  ```

### 3. Current User Profile
- **URL**: `GET /auth/me`
- **Headers**:
  `Authorization: Bearer <accessToken>`
