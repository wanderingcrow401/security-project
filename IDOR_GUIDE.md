# IDOR Exploitation Guide

This guide walks you through exploiting the IDOR vulnerability in SchoolMS.

## Level 1: Basic Exploitation

### Step 1: Login
- Visit `http://localhost:5000/login`
- Use credentials: `student1` / `pass`

### Step 2: Access All Documents
- Click "All Documents" in the navigation
- You'll see a list of all documents in the system

### Step 3: Exploit IDOR
1. Click "View" on any document
2. Notice the URL: `http://localhost:5000/view_document?doc_id=5`
3. Change `5` to `1`: `http://localhost:5000/view_document?doc_id=1`
4. Press Enter
5. **You can now view a document belonging to another user!**

## Level 2: Systematic Exploitation

### Enumerate All Documents
1. Start with `doc_id=1`
2. Increment to find all documents
3. Document what you find:
   - Document 1: Title, Owner, Content
   - Document 2: Title, Owner, Content
   - etc.

### Map the System
Create a spreadsheet:
| Doc ID | Title | Owner | Type | Content | Accessible |
|--------|-------|-------|------|---------|------------|
| 1 | ... | ... | ... | ... | ✅ |
| 2 | ... | ... | ... | ... | ✅ |

## Level 3: Advanced Analysis

### Questions to Answer:
1. **How comprehensive is the leak?**
   - Can you access ALL documents? (Answer: Yes)
   - Only your own role? (Answer: No)
   - Sensitive information? (e.g., exam papers, personal assignments)

2. **What could an attacker do?**
   - Copy exam papers before exams
   - Read other students' assignments
   - View teacher materials
   - Gather personal information

3. **Impact Assessment:**
   - Educational impact: 🔴 High (Exams compromised)
   - Privacy impact: 🔴 High (Personal documents exposed)
   - Data integrity: 🟢 Low (No modification in this version)

### How Would You Fix It?

**Current vulnerable code:**
```python
cursor.execute("SELECT * FROM documents WHERE id = %s", (doc_id,))
```

**Fixed code:**
```python
cursor.execute(
    "SELECT * FROM documents WHERE id = %s AND owner_id = %s",
    (doc_id, session['user_id'])
)

# If document not found or doesn't belong to user
if not document:
    return "Access Denied", 403
```

**Additional fixes:**
- Admin should have special permissions to view all documents
- Teachers might view student submissions (need proper implementation)
- Implement proper logging and auditing

## Level 4: Prevention Strategies

### 1. **Input Validation**
- Validate that doc_id is a valid integer
- Add rate limiting

### 2. **Authorization Checks**
- Always verify ownership before granting access
- Use role-based access control (RBAC)

### 3. **Logging & Monitoring**
```python
# Log all document access attempts
print(f"User {session['user_id']} attempted to access document {doc_id}")
```

### 4. **Testing**
- Create test cases for unauthorized access
- Automated security testing
- Regular penetration testing

## Real-World Scenarios

### Scenario 1: Bank Account Access
```
Bad: /account?id=123  → Shows account of ID 123 (even if not yours)
Good: /account → Shows YOUR account only
```

### Scenario 2: Email Access
```
Bad: /email?user_id=456  → Can read any user's emails
Good: /email → Shows your emails, with auth first
```

### Scenario 3: Medical Records
```
Bad: /patient?record_id=789  → Access any patient's medical info
Good: /patient_record → Only show YOUR record to you
```

## Tools & Techniques

### Finding IDOR Vulnerabilities:
1. **Parameter Analysis**: Look for numeric IDs in URLs
2. **Fuzzing**: Try different ID values
3. **Enumeration**: Systematically try all IDs
4. **API Testing**: Use Burp Suite or similar tools
5. **Automated Scanning**: Tools like OWASP ZAP

### Burp Suite Guide:
```
1. Intercept request: GET /view_document?doc_id=1
2. Send to Repeater
3. Change doc_id to 2, 3, 4, etc.
4. Observe which return data (not 404)
5. Those are accessible documents!
```

## Detection Methods

### How to Detect IDOR in Code Review:
```python
# 🚨 WARNING SIGNS:

# ❌ Direct object access without ownership check
def view_user(user_id):
    user = User.query.get(user_id)  # No check!
    return render_template('user.html', user=user)

# ✅ CORRECT:
def view_user(user_id):
    user = User.query.get(user_id)
    if user.id != current_user.id:  # Add ownership check
        abort(403)
    return render_template('user.html', user=user)
```

### Code Review Checklist:
- [ ] Does the route accept an object ID as input?
- [ ] Are there ownership checks before returning data?
- [ ] Does admin have special access privileges?
- [ ] Is the check on the right side (server, not client)?
- [ ] Are there any forgotten endpoints?

## Practice Exercises

### Exercise 1: Find Patterns
- How many documents does each user have?
- What's the pattern in document IDs?
- Are there gaps in IDs?

### Exercise 2: Extract Data
- Export all documents to a text file
- Create a database of what you found
- Organize by user, type, and sensitivity

### Exercise 3: Impact Report
Write a report:
```
TITLE: IDOR Vulnerability in SchoolMS

SEVERITY: Critical

AFFECTED ENDPOINT: GET /view_document?doc_id=X

VULNERABILITY: No authorization check on document access

IMPACT:
- Unauthorized access to all documents
- Exposure of student assignments
- Compromise of exam papers
- Privacy violation

RECOMMENDATION: Implement ownership verification

CODE FIX: [Include your fix here]
```

## Common IDOR Variations

1. **Numeric IDs**: `/user?id=123` (Most common)
2. **UUID/GUID**: `/profile?uid=550e8400-e29b-41d4-a716-446655440000`
3. **Username**: `/profile?username=admin`
4. **Email**: `/settings?email=user@example.com`
5. **Hashed IDs**: `/document?doc_hash=abc123def456...`
6. **Multiple Parameters**: `/report?user=5&month=1`

---

**Remember**: The goal is to understand the vulnerability, not to cause harm. Use this knowledge responsibly! 🎓
