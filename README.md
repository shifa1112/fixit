# FixIt

Complaint tracker for a hostel or housing society (MERN).

FixIt is a complaint tracker for hostels and housing societies. Complaints shared on WhatsApp or by word of mouth are easily forgotten or repeated. FixIt records them in one place and shows their progress.

Features
Register and log in (passwords are hashed, login uses JWT)
Two roles: resident and admin
Residents raise complaints and see only their own
Admins see all complaints and change their status, with history saved in the database
- Duplicate warning for unresolved complaints (ignores letter case and extra spaces)
- A resolved complaint cannot be reopened if a matching one is open
- Confirmation before changing status.
Dashboard with status counts, and a status filter
Input validation and error messages
Technologies

MongoDB, Mongoose, Express.js, React (Vite), Node.js, JSON Web Token, bcryptjs

Architecture

React client -> Express REST API -> MongoDB

client/src/           React app
  components/         Login, dashboard, complaint form and list
  api.js              API calls
server/src/
  config/             Database connection
  models/             User and Complaint
  routes/             API routes
  controllers/        Request logic
  middleware/         Authentication and error handling
API
Method	Route	Access
POST	/api/auth/register	Public
POST	/api/auth/login	Public
POST	/api/complaints	Logged in
GET	/api/complaints	Logged in (residents get only their own)
GET	/api/complaints/:id	Owner or admin
PATCH	/api/complaints/:id/status	Admin
Setup and run

Requirements: Node.js 26 and MongoDB running locally.

git clone https://github.com/shifa1112/fixit.git
cd fixit

Backend:

cd server
npm install
copy .env.example .env
npm run dev

In .env, set JWT_SECRET to your own long random text.

Frontend (second terminal, from the fixit folder):

cd client
npm install
npm run dev

Open http://localhost:5173

Admin account: register a user, then change its role to admin in the users collection using MongoDB Compass. Log in again.

Testing (manual, with Postman and the browser)
Test	Result
Register	201
Duplicate email	409
Login	200
Wrong password	401
Create complaint	201
Duplicate complaint	409
Resident changes status	403
Admin changes status	200
Admin lists complaints	200

In the browser: register, login, new complaint, duplicate warning, admin status change and filter.

Screenshots

Login Dashboard New complaint Duplicate warning Resident list Admin view

Demo video
https://drive.google.com/file/d/1nkL7eIYZPmDE6qQhXzQwU8GwB9sC_ho2/view?usp=sharing



Known limitations
- Two identical complaints sent at the same moment could both be saved
- Complaints cannot be edited or deleted from the app
Admin role is set manually in the database
Login expires after 1 hour
Status history is not shown on screen
No overdue alerts
AI development experience

I used Code0 (CodeZero) with a free OpenRouter model to understand the code and build APIs. I reviewed its changes before allowing them and tested the results.

1. Understanding the backend
Asked: Explain server.js step by step without changing code.
How it helped: Showed the startup order and what each middleware does. The first attempt failed because it could not find the file.
Verified: Compared the answer with server.js, including errorHandler and .catch().
Outcome: Mostly correct. "Handles any uncaught errors" was too broad.
2. Register and login APIs
Asked: Create the APIs with validation and password hashing.
How it helped: Wrote the controller and routes and explained them.
Verified: Rejected two wrong server.js edits, fixed the file and tested in Postman.
Outcome: Working. I added the role field and an 8-character minimum .
3. Complaint APIs
Asked: Build complaint APIs with login protection, roles and a duplicate check.
How it helped: Planned the work, then built the middleware, controller and routes.
Verified: Its summary looked up the user by email, but the token holds only the id. I asked it to use findById before approving, then tested in Postman.
Outcome: Working, with the results shown in Testing.
 4. Review and fixes
- Asked: Review client/src, apply suggestions and fix the duplicate check.
- How it helped: Added error handling, a status confirmation and better duplicate checks.
- Verified: Rejected faulty versions.
