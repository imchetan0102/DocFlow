# DocFlow – URL Shortener API

A RESTful URL Shortener API built with **Django REST Framework** and **PostgreSQL**.

DocFlow allows users to convert long URLs into short, shareable links with custom aliases, click tracking, expiration management, and analytics.

## Features

- Create short URLs with automatically generated short codes.
- Create custom short aliases.
- Redirect short URLs to their original destinations.
- Track the number of clicks.
- Set expiration dates for short URLs.
- Activate or deactivate short URLs.
- Search URLs by short code or original URL.
- Filter URLs by active status.
- Sort URLs by creation date and click count.
- Pagination support.
- JWT authentication.
- API request throttling.
- Interactive Swagger API documentation.

## Tech Stack

| Technology | Purpose |
|---|---|
| Python | Programming language |
| Django | Backend framework |
| Django REST Framework | REST API development |
| PostgreSQL | Database |
| Simple JWT | Authentication |
| drf-spectacular | API documentation |
| Postman | API testing |
| Git & GitHub | Version control |

## API Endpoints

### URL Management

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/api/urls/` | List all URLs | Public |
| POST | `/api/urls/` | Create a short URL | Required |
| GET | `/api/urls/{id}/` | Retrieve URL details | Public |
| DELETE | `/api/urls/{id}/` | Delete a URL | Required |
| GET | `/api/urls/{id}/analytics/` | View URL analytics | Public |

### Redirection

| Method | Endpoint | Description |
|---|---|---|
| GET | `/{short_code}/` | Redirect to original URL |

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/token/` | Obtain JWT access and refresh tokens |
| POST | `/api/token/refresh/` | Refresh access token |

### API Documentation

- Swagger UI: `/api/docs/`
- OpenAPI Schema: `/api/schema/`

## Example API Request

**Create a short URL**

`POST /api/urls/`

Request body:

```json
{
    "original_url": "https://www.github.com",
    "short_code": "github"
}
```

Response example:

```json
{
    "id": 1,
    "original_url": "https://www.github.com",
    "short_code": "github",
    "created_at": "2026-12-19T10:00:00Z",
    "expires_at": null,
    "click_count": 0,
    "is_active": true
}
```

## Search, Filtering and Pagination

The API supports query parameters:

- Search: `?search=github`
- Filter: `?is_active=true`
- Sort: `?ordering=-created_at`
- Pagination: `?page=2`
- Page size: `?page_size=10`

These parameters can be combined.

## Authentication

DocFlow uses JWT authentication through Simple JWT.

Protected operations require an access token in the request header:

```text
Authorization: Bearer <access_token>
```

Read operations are publicly accessible, while creating and deleting URLs require authentication.

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/imchetan0102/DocFlow.git
cd DocFlow/backend
```

### 2. Create and activate a virtual environment

```bash
python -m venv venv
```

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file inside the `backend` directory.

Add your own configuration:

```env
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=127.0.0.1,localhost

DB_NAME=urlshortener_db
DB_USER=your-database-user
DB_PASSWORD=your-database-password
DB_HOST=localhost
DB_PORT=5432
```

Never commit your actual `.env` file or database credentials.

### 5. Run database migrations

```bash
python manage.py migrate
```

### 6. Create a superuser

```bash
python manage.py createsuperuser
```

### 7. Start the development server

```bash
python manage.py runserver 8002
```

The API will be available at:

`http://127.0.0.1:8002/`

Swagger documentation:

`http://127.0.0.1:8002/api/docs/`

## Future Improvements

- Frontend integration.
- Cloud deployment.
- Additional API testing and automated test coverage.

## Author

**YChetan Khadse**

GitHub: [@imchetan0102](https://github.com/imchetan0102)

---

Built as a backend development project using Django REST Framework and PostgreSQL.