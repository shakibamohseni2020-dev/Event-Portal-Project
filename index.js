const express= require('express');
const bodyParser=require('body-parser');
const cors = require('cors');
const path = require('path');
const eventRoutes = require('./routes/event.routes');
const db = require('./config/db.config');
const app = express();
const PORT = process.env.PORT || 3000;
const notificationService = require('./services/notification.service');
//enabling cors for all routes
app.use(cors()); 
app.use(bodyParser.json()); 
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/', express.static(path.join(__dirname, 'public'))); 
app.use('/api/events', eventRoutes);
//get route for api path
app.get('/api', (req, res) => {
    res.json({ message: "Welcome to the Event Portal API." });
});
app.get('/api/notifications', (req, res) => {
    res.json(notificationService.getAll());
});
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}.`);
});