const express = require('express');
const router = express.Router();
const events = require('../controllers/event.controller');
const { upload } = require('../middleware/upload');
//creation of new event
router.post('/', upload('image'), events.create);
router.get('/', events.findAll);
router.get('/:id', events.findOne);
router.put('/:id', upload('image'), events.update);
router.delete('/:id', events.remove);

module.exports = router;