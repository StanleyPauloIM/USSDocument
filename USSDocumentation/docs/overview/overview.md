---
id: overview
title: Ola USSD Client Overview
sidebar_position: 1
---
# Ola USSD Client

A lightweight USSD gateway API consumer built with Go that handles USSD session management and menu navigation.

## Features

- RESTful API endpoint for receiving USSD gateway callbacks
- Session state management with database persistence
- Menu navigation system with extensible business logic
- PostgreSQL support with SQLite fallback
- Configurable port and database settings
- Health check endpoint

## Project Structure

```
ola-ussd-client/
├── main.go                  # Application entry point
├── config/
│   └── config.go            # Configuration management
├── internal/
│   ├── database/
│   │   └── database.go      # Database connection setup
│   ├── handlers/
│   │   └── ussd_handler.go  # HTTP request handlers
│   ├── menu/
│   │   └── menu.go          # Menu navigation logic
│   └── models/
│       ├── session.go       # Session database model
│       └── ussd.go          # Request/Response structures
└── README.md
```

## API Endpoints

### POST /ussd/callback
Receives USSD requests from the gateway.

**Request Body:**
```json
{
  "msisdn": "1234567890",
  "session_id": "unique-session-id",
  "transaction_id": "unique-transaction-id",
  "input": "1"
}
```

**Response Body:**
```json
{
  "session_id": "unique-session-id",
  "transaction_id": "unique-transaction-id",
  "output": [
    "Welcome to USSD Service",
    "1. Account Information",
    "2. Services",
    "3. Help",
    "0. Exit"
  ],
  "end_session": false
}
```

### GET /health
Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "service": "ola-ussd-client"
}
```

## Configuration

The application is configured via environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | HTTP server port | `8080` |
| `POSTGRES_HOST` | PostgreSQL host | - |
| `POSTGRES_PORT` | PostgreSQL port | `5432` |
| `POSTGRES_USER` | PostgreSQL username | - |
| `POSTGRES_PASSWORD` | PostgreSQL password | - |
| `POSTGRES_DB` | PostgreSQL database name | - |
| `POSTGRES_SSLMODE` | PostgreSQL SSL mode | `disable` |
| `SQLITE_PATH` | SQLite database file path | `./ussd.db` |

**Note:** If `POSTGRES_HOST`, `POSTGRES_USER`, and `POSTGRES_DB` are provided, PostgreSQL will be used. Otherwise, the application defaults to SQLite.

## Getting Started

### Prerequisites

- Go 1.19 or higher
- PostgreSQL (optional, SQLite used by default)

### Installation

1. Clone the repository or navigate to the project directory:
```bash
cd ola-ussd-client
```

2. Install dependencies:
```bash
go mod download
```

3. Build the application:
```bash
go build -o ussd-client
```

### Running the Application

#### With SQLite (default):
```bash
go run main.go
```

Or with custom port:
```bash
PORT=9090 go run main.go
```

#### With PostgreSQL:
```bash
export POSTGRES_HOST=localhost
export POSTGRES_USER=postgres
export POSTGRES_PASSWORD=yourpassword
export POSTGRES_DB=ussd_db
export PORT=8080

go run main.go
```

Or create a `.env` file (you'll need to add environment loading):
```env
PORT=8080
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=yourpassword
POSTGRES_DB=ussd_db
POSTGRES_SSLMODE=disable
```

### Testing the API

Using curl to test the callback endpoint:

```bash
curl -X POST http://localhost:8080/ussd/callback \
  -H "Content-Type: application/json" \
  -d '{
    "msisdn": "1234567890",
    "session_id": "test-session-123",
    "transaction_id": "txn-123",
    "input": ""
  }'
```

Navigate through the menu:
```bash
curl -X POST http://localhost:8080/ussd/callback \
  -H "Content-Type: application/json" \
  -d '{
    "msisdn": "1234567890",
    "session_id": "test-session-123",
    "transaction_id": "txn-124",
    "input": "1"
  }'
```

Check health:
```bash
curl http://localhost:8080/health
```

## Menu Structure

The current implementation includes a sample menu structure:

```
Main Menu
├── 1. Account Information
│   ├── 1. Check Balance
│   ├── 2. View Profile
│   └── 0. Back to Main Menu
├── 2. Services
│   ├── 1. Transfer Money
│   ├── 2. Buy Airtime
│   ├── 3. Pay Bills
│   └── 0. Back to Main Menu
├── 3. Help
│   └── 0. Back to Main Menu
└── 0. Exit
```

## Extending the Application

### Adding New Menu Items

Edit `internal/menu/menu.go` and:

1. Add new menu cases in the appropriate handler functions
2. Update the menu display strings
3. Implement the business logic for the new menu items

### Adding Additional Session Data

Modify `internal/models/session.go` to add new fields to the `Session` struct, then:

```bash
# The database will auto-migrate on next run
go run main.go
```

### Custom Business Logic

Implement your business logic in `internal/menu/menu.go` within the menu handler functions. You can:

- Call external APIs
- Perform calculations
- Query additional data from the database
- Store custom data in the `SessionData` JSON field

## Database Schema

The `ussd_sessions` table includes:

- `id`: Primary key
- `session_id`: Unique session identifier
- `transaction_id`: Transaction identifier
- `msisdn`: User's phone number
- `current_menu`: Current menu location
- `menu_history`: JSON array of previous menus
- `user_input`: Last user input
- `session_data`: JSON for additional data
- `is_active`: Whether session is active
- `created_at`, `updated_at`, `deleted_at`: Timestamps

## Development

### Running in Development Mode

```bash
go run main.go
```

### Building for Production

```bash
go build -o ussd-client
./ussd-client
```

### Cross-compilation

For Linux:
```bash
GOOS=linux GOARCH=amd64 go build -o ussd-client-linux
```

For Windows:
```bash
GOOS=windows GOARCH=amd64 go build -o ussd-client.exe
```

## License

MIT License

## Support

For issues and questions, please open an issue in the repository.

