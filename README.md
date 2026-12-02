# Employee Management System: Spring Boot + React CRUD

A full-stack CRUD application for managing employees. The **Spring Boot** backend exposes a validated REST API on top of **MySQL**, and the **React** frontend (Vite, Bootstrap, Font Awesome) provides the table, forms and toast notifications.

The project started as a server-rendered Thymeleaf app and was then split into a REST API and a separate React single-page app.

<!-- Add screenshots here, e.g. ![Employee list](docs/list.png) -->

## Features

- View all employees in a table with icons on every column
- Add a new employee with a validated form
- Edit an existing employee (the same form is reused)
- View one employee's details in a modal
- Delete one employee or all employees, each behind a confirmation dialog
- Inline red error messages with icons under each invalid input
- Toast messages after every success or failure
- Client-side validation that mirrors the backend rules, plus backend errors shown on the matching field (for example, a duplicate email)
- Search support in the API (`keyword` and `field` query parameters)

## Tech stack

| Layer | Technologies |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Web, Spring Data JPA, Hibernate, Bean Validation, Lombok |
| Database | MySQL 8 |
| Frontend | React, Vite, React Router, Axios, Bootstrap 5, Font Awesome, React-Toastify |

## Project structure

```
.
├── backend/
│   └── src/main/java/com/example/backend/
│       ├── config/       CorsConfig
│       ├── controller/   EmployeeRestController
│       ├── dto/          EmployeePatchDTO
│       ├── entity/       Employee, Gender, Role, Department
│       ├── exception/    GlobalExceptionHandler + custom exceptions
│       ├── repository/   EmployeeRepository
│       └── service/      EmployeeService
└── frontend/
    └── src/
        ├── api/          employeeApi.js (Axios calls)
        ├── components/   ConfirmModal, EmployeeViewModal
        ├── pages/        EmployeeListPage, EmployeeFormPage
        ├── utils/        format.js
        ├── App.jsx
        └── main.jsx
```

The backend follows a layered design: **controller → service → repository → database**.

## API endpoints

Base URL: `http://localhost:8080/api/employees`

| Method | Endpoint | Description | Success |
|---|---|---|---|
| GET | `/` | List employees (optional `?keyword=&field=`) | 200 |
| GET | `/{id}` | Get one employee | 200 |
| GET | `/options` | Gender, role and department values for the dropdowns | 200 |
| POST | `/` | Create an employee | 201 |
| PUT | `/{id}` | Update an employee | 200 |
| DELETE | `/{id}` | Delete one employee | 204 |
| DELETE | `/` | Delete all employees | 204 |

Errors come back as JSON:

```json
{
  "timestamp": "2026-12-02T19:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "One or more fields are invalid",
  "fieldErrors": { "email": "Please provide a valid email address" },
  "path": "/api/employees"
}
```

| Status | Meaning |
|---|---|
| 400 | Validation failed or malformed request |
| 404 | Employee not found |
| 409 | Email already in use, or a data conflict |
| 500 | Unexpected error (details are logged, not exposed) |

## Validation rules

| Field | Rule |
|---|---|
| First name, last name | Required, 2 to 50 characters, letters plus spaces, hyphens and apostrophes |
| Email | Required, valid format, unique, up to 100 characters |
| Gender, role, department | Required, must be one of the enum values |
| Salary | Required, between 0.01 and 10,000,000 |

## Getting started

### Prerequisites

- JDK 21
- Maven
- MySQL 8
- Node.js 18 or later

### 1. Database

```sql
CREATE DATABASE employee_db_front_back;
```

### 2. Backend

Configure `backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/employee_db_front_back?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=YOUR_USERNAME
spring.datasource.password=YOUR_PASSWORD
spring.jpa.hibernate.ddl-auto=update
```

Run it:

```bash
cd backend
mvn spring-boot:run
```

The API is now available at `http://localhost:8080/api/employees`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

If the backend runs on a different address or port, create `frontend/.env`:

```
VITE_API_URL=http://localhost:8081/api
```

Restart `npm run dev` after changing `.env`.

## Troubleshooting

- **"Port 8080 was already in use":** another process (often an earlier run of this app) holds the port. Stop it, or set `server.port=8081` in `application.properties` and update `VITE_API_URL` to match.
- **Browser shows a CORS error:** `CorsConfig` allows `localhost:5173` and `localhost:3000`. Add your frontend's origin there if it differs.
- **"Cannot reach the server" toast:** the backend isn't running, or `VITE_API_URL` points to the wrong address.

## Possible improvements

- Search box and pagination in the table
- Spring Security with login and roles (protect "Delete all")
- Request and response DTOs instead of exposing the entity
- `BigDecimal` for salary instead of `Double`
- Docker Compose for MySQL, backend and frontend
- Unit and integration tests

## License

Released under the MIT License. Add a `LICENSE` file to the repository if you want to use it.
