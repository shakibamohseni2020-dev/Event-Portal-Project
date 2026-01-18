//importing event modal
const Event = require('../models/event.models');
//importing event emitter for sending notification when event created 
const eventEmitter = require('../events/event.emitter');
const getImagePath=(req, oldImagepath=null)=>{  //image path
    if(req.file){
        return `/uploads/${req.file.filename}`;
    }
    return oldImagepath;  
};
exports.create=async(req, res, next)=>{  //handle creation of an event 
    try{
        if(!req.body.name || !req.body.date || !req.body.time || !req.body.location){
            const error=new Error("Missing required event fields: name, date, time, location.");
            error.statusCode=400;
            return next(error);
        }
        const newEvent={  //construct the new event object from the req body
            name:req.body.name,
            date:req.body.date,
            time:req.body.time,
            location:req.body.location,
            description:req.body.description ||'',
            imagePath:getImagePath(req),
            attendee_emails: req.body.attendee_emails ||'',
        };
        const data = await Event.create(newEvent);  //save new event to databas 
        eventEmitter.emit('eventCreated', data);
        res.status(201).send(data);
    }catch(error){
        next(error);
    }
};
exports.findAll=async(req, res, next)=>{  //controller function to retrieve all events
    try{
        const data=await Event.getAll();
        res.send(data);
    }catch(error){
        next(error);
    }
};
exports.findOne=async(req, res, next)=>{  //controller function to retrieve a single event by ID
    try{
        const id=req.params.id;
        const data=await Event.findById(id);
        if(!data){
            const error=new Error("Event not found.");
            error.statusCode=404;
            return next(error);
        }
        res.send(data);
    }catch(error){
        next(error);
    }
};
exports.update=async(req, res, next)=>{  //update an existing event by ID
    try{
        const id=req.params.id;
        const existingEvent=await Event.findById(id);
        if(!existingEvent){
            const error=new Error(`Can't update event: ID${id} not found`);
            error.statusCode=404;
            return next(error);
        }
        const finalImagePath=getImagePath(req, existingEvent.image_path);  //using new upload req or keep the  existing event image path
        const eventData={
            name:req.body.name,
            date:req.body.date,
            time:req.body.time,
            location:req.body.location,
            description:req.body.description || '',
            image_path:finalImagePath,
            attendee_emails: req.body.attendee_emails || '',
        };
        const result=await Event.updateById(id, eventData);  //update event in the database
        if(result.affectedRows===0){
            const error=new Error(`Update failed for event ID${id}.`);
            error.statusCode=404;
            return next(error);
        }
        // fetch the updated event and emit update notification/email
        const updated = await Event.findById(id);
        eventEmitter.emit('eventUpdated', updated);
        res.send({message:"Event updated successfully.", event: updated});  //success msg
    }catch(error){
        next(error);
    }
};
exports.remove=async(req, res, next)=>{  //delete event by ID
    try{
        const id=req.params.id;
        const result=await Event.remove(id);
        if(result.affectedRows===0){
            const error=new Error(`Delete failed: Event ID${id} not found.`);
            error.statusCode=404;
            return next(error);
        }
        res.status(204).send();
    }catch(error){
        next(error);
    }
};