# SheSecure Backend Repository

This repository hosts the backend testing elements, API mocks, database query integrity verification, and system capacity performance testing for the SheSecure platform.

## Repository Structure

- `.github/workflows/backend-tests.yml`: Automated CI/CD script.
- `mock-backend/`: Node.js Express server matching SheSecure client API configurations.
  - `server.js`: API routes, models, and mock delay configurations.
  - `tests/`: Automated unit and database tests.
    - `api.test.js`: Checks endpoint JSON payloads and response codes.
    - `db.test.js`: Verifies relational constraints and CRUD operations.
- `load-tests/`: Stress testing files representing concurrent loads.
  - `run_load_test.py`: Out-of-the-box Python stress tester simulating 100 virtual users for 60 seconds (no external dependencies required).
  - `run-load-test.js`: Node.js autocannon-powered stress tester.
- `reports/`: Folder holding the generated Excel sheet.
  - `backend_test_cases_report.xlsx`: Clean formatted spreadsheet containing 100 backend and performance test cases.

## Getting Started

### 1. Running the API Mock Server
To run the server locally:
```bash
cd mock-backend
npm install
npm start
```
By default, the server runs on port `8000`.

### 2. Running API & Database Tests
Execute Jest assertions:
```bash
npm test
```

### 3. Executing Performance Load Testing (100 concurrent users, 1 minute)
**Option A: Using Python (Recommended - runs out-of-the-box)**
Start the mock backend in one window, and run the load tester in another:
```bash
python load-tests/run_load_test.py
```

**Option B: Using Node.js Autocannon**
Ensure package devDependencies are installed, then run:
```bash
npm run load-test
```
Outputs Requests Per Second (RPS) and latency profiles (Average, Minimum, Maximum).
