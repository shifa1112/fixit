## Task 1: Understanding the backend

Asked: Explain server.js step by step without changing code.
How it helped: Showed me the startup order and what each middleware does.
What I checked: Compared it with server.js, including errorHandler and .catch().
Outcome: Mostly correct. "Any uncaught errors" was too broad.

the first attempt failed because Code0 couldn't find the file.

## Task 2: Register and login APIs
Asked: Create the APIs with validation and password hashing.
How it helped: Wrote the controller and routes and explained them.
What I checked: Rejected two wrong server.js edits, fixed server.js, and tested in Postman.
Changes after review: Added role and an 8-character minimum, with help from another AI assistant.
Outcome: Register 201, duplicate email 409, login 200, wrong password 401.

## Task 3: Build Complaint APIs
Outcome: Create 201, duplicate 409, resident status change 403, admin status change 200, admin list 200.
Known limitation: the duplicate check treats "Block A" and "block a" as different places.

# Task 4: Review and fixes
Asked: Review client/src, apply its suggestions and fix the duplicate check.
How it helped: Added a session check, request timeout, error handling, status confirmation, and a case and space insensitive duplicate check.
What I checked: Rejected faulty api.js and reopen-check versions..

Known limitation: two identical complaints sent at exactly the same moment could both be saved.