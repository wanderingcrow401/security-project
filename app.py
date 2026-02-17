from flask import Flask, render_template, request, redirect, url_for, session
import mysql.connector
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'supersecretkey')

# Database Configuration
def get_db_connection():
    try:
        conn = mysql.connector.connect(
            host=os.environ.get('DB_HOST', 'localhost'),
            user=os.environ.get('DB_USER', 'root'),
            password=os.environ.get('DB_PASSWORD', ''),
            database=os.environ.get('DB_NAME', 'dms')
        )
        return conn
    except mysql.connector.Error as err:
        return None

@app.route('/')
def home():
    if 'user_id' in session:
        return redirect(url_for('dashboard'))
    return redirect(url_for('login'))

@app.route('/login', methods=['GET', 'POST'])
def login():
    error = None
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']
        
        conn = get_db_connection()
        if conn:
            cursor = conn.cursor(dictionary=True)
            # Vulnerable SQL query (demonstration) or standard parameterization?
            # Request didn't specify SQL injection, so I'll use parameterized queries for login to focus on IDOR
            cursor.execute("SELECT * FROM users WHERE username = %s AND password = %s", (username, password))
            user = cursor.fetchone()
            cursor.close()
            conn.close()
            
            if user:
                session['user_id'] = user['id']
                session['username'] = user['username']
                session['role'] = user['role']
                return redirect(url_for('dashboard'))
            else:
                error = 'Invalid Credentials. Please try again.'
        else:
            error = 'Database connection failed. Please check your XAMPP MySQL server or .env configuration.'
            
    return render_template('login.html', error=error)

@app.route('/dashboard')
def dashboard():
    if 'user_id' not in session:
        return redirect(url_for('login'))
    
    conn = get_db_connection()
    documents = []
    if conn:
        cursor = conn.cursor(dictionary=True)
        # Show only user's documents in the list, but allow accessing others via URL
        cursor.execute("SELECT id, title FROM documents WHERE owner_id = %s", (session['user_id'],))
        documents = cursor.fetchall()
        cursor.close()
        conn.close()
        
    return render_template('dashboard.html', username=session['username'], documents=documents)

@app.route('/view_document')
def view_document():
    if 'user_id' not in session:
        return redirect(url_for('login'))
        
    doc_id = request.args.get('doc_id')
    
    if not doc_id:
        return "Document ID is required", 400
        
    conn = get_db_connection()
    document = None
    if conn:
        cursor = conn.cursor(dictionary=True)
        
        # VULNERABILITY: IDOR (Insecure Direct Object Reference)
        # We are NOT checking if the session['user_id'] matches the document's owner_id
        cursor.execute("SELECT * FROM documents WHERE id = %s", (doc_id,))
        document = cursor.fetchone()
        
        cursor.close()
        conn.close()
    
    if document:
        return render_template('document.html', document=document)
    else:
        return "Document not found", 404

@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('login'))

if __name__ == '__main__':
    app.run(debug=True)
