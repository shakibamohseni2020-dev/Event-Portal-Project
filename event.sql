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