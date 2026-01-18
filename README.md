# Event Portal
This is a server-side event management application built with Node.js, Express, and MySQL. It allows a community center to perform full CRUD (Create, Read, Update, Delete) operations on events, manage image uploads, and send automated email notifications to attendees using an event-driven architecture. 

# Features
1. Full CRUD Functionality:
 Create, view, update, and delete events via a API.
2.  Image Uploads:
handling secure file uploads (images only, max 500KB) and serve them statically.
3. Database Persistence:
 Stores all event data and image paths in a MySQL database.
4. Asynchronous Email Notifications:
 Uses an Event Emitter to trigger Nodemailerfor sending emails to attendees upon event creation or update, ensuring the main API thread remains fast and responsive.
5. Automatic Cleanup:
 Uses the Node.js `fs` module to automatically delete old image files from the server's disk when an event is updated or removed, preventing storage waste.
6. Frontend Client:
 A basic HTML/CSS/JavaScript client to interact with the API endpoints.

 # project Architecture
 1. HTML/CSS/JavaScript:
 It is a basic client side  static front files in public folder that interract with the Api
 2. Node.js/Express:
 It is a server runtime which handels routing, middleware and business logic execution
 3. Mysql:
 It is a database which provide storage for all event records
 4. Nodemailer/Fs moduel:
 It hendels external communication like email and file system operation


# Quick start
1. Install dependencies:
npm init -y
npm install express mysql2 dotenv nodemailer
npm install --save-dev nodemon

2. Copy `.env` from your backup or create one with these variables:
DB_HOST=localhost
DB_USER=root
DB_PASS=your_db_password
DB_NAME=your_db_name
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-email-app-password

3. Create the databse:
CREATE DATABASE event_management_db;
USE event_management_db;

CREATE TABLE events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    date DATE NOT NULL,
    time TIME NOT NULL,
    location VARCHAR(255) NOT NULL,
    description TEXT,
    image_path VARCHAR(255),
    attendee_emails TEXT 
);
4. start  node index.js
Access on browser:http://localhost:3000

# Notifications
-- Server sends notification emails on event create/update via `nodemailer`.
-- Client polls `/api/notifications` every 5s and immediately after create/update/delete to surface email send successes/failures.

# Project structure
1.  `index.js` - server entry (routes + notification polling endpoint)
2.  `routes/` - Express routes
3.  `controllers/` - Request handlers
4.  `models/` - DB queries (MySQL via `mysql2/promise`)
5.  `services/email.service.js` - email sending logic
6.  `services/notification.service.js` - in-memory notification queue
7.  `events/event.emitter.js` - internal EventEmitter wiring
8.  `public/` - static frontend (HTML/CSS/JS)