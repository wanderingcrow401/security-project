# Document Management System (DMS)

A simple, vulnerable-by-design Flask web application demonstrating an **IDOR (Insecure Direct Object Reference)** vulnerability.

## Prerequisites

- Python 3.x
- MySQL (via XAMPP or standalone)

## Installation & Setup for Developers

### 1. Database Setup
1.  **Import the Database**:
    - If you are setting this up for the first time, you can use the included `dms.sql` file (which contains the full database dump) or `init_db.sql`.
    - Open your MySQL management tool (e.g., phpMyAdmin at `http://localhost/phpmyadmin`).
    - Create a database (e.g., `dms` if not importing the full dump).
    - Import `dms.sql`.

### 2. Python Environment Setup
1.  **Clone the repository** (if you haven't already):
    ```bash
    git clone <repository-url>
    cd security-project
    ```
2.  **Create a virtual environment (optional but recommended)**:
    ```bash
    python -m venv venv
    # Windows
    venv\Scripts\activate
    # Mac/Linux
    source venv/bin/activate
    ```
3.  **Install dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

### 3. Configuration
1.  **Environment Variables**:
    - Copy the example environment file:
        ```bash
        cp .env.example .env
        # Windows Command Prompt: copy .env.example .env
        ```
    - Open `.env` and configure your database credentials:
        ```ini
        DB_HOST=localhost
        DB_USER=root
        DB_PASSWORD=
        DB_NAME=dms
        ```

### 4. Running the Application
1.  Start the Flask app:
    ```bash
    python app.py
    ```
2.  Open your web browser and navigate to: http://127.0.0.1:5000

## Usage Scenarios

### Default Users
| Username | Password | Role |
|----------|----------|------|
| userA    | pass123  | user |
| userB    | pass123  | user |
| admin    | admin123 | admin|

### Vulnerability Demo (IDOR)
1.  Log in as `userA`.
2.  Click on "UserA Private Doc".
3.  Observe the URL: `.../view_document?doc_id=1`.
4.  **Exploit**: Change `doc_id=1` to `doc_id=2` in the URL.
5.  **Result**: You can see UserB's private document.

## Disclaimer
**This application is vulnerable by design.** DO NOT deploy this code to a production environment.
