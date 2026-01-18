const pool=require('../config/db.config');  //import database connection 
const fs= require('fs');
const path=require('path');
const deleteImageFile = (filePath) => {
    if (!filePath) return;
    const absolutePath = path.join(__dirname, '..', filePath);
    fs.unlink(absolutePath, (err) => {
        if (err) {
            console.warn(`[FS Cleanup] Failed to delete file: ${absolutePath}. Error: ${err.message}`);
        } else {
            console.log(`[FS Cleanup] Successfully deleted file: ${absolutePath}`);
        }
    });
};
const sql={  //all sql quiery used by event model
    INSERT: "INSERT INTO events (name, date, time, location, description, image_path, attendee_emails) VALUES (?,?,?,?,?,?,?)",
    SELECT_ALL: "SELECT * FROM events",
    SELECT_ONE: "SELECT * FROM events WHERE id = ?",
    UPDATE: "UPDATE events SET name = ?, date = ?, time = ?, location = ?, description = ?, image_path = ?, attendee_emails = ? WHERE id = ?",
    DELETE: "DELETE FROM events WHERE id = ?",
};
const executeAndHandle=async (queryName, sqlQuery, params=[])=>{  //executer database query and handle error
    try{
        const[results]=await pool.execute(sqlQuery, params);
        return results;
    }catch(error){
        throw new Error(`Database error during ${queryName}:`, error);
        throw error;
    }
};
const Event={  //defining event model 
    async create(newEvent){  //1: create=> inset new event record
        const{ name, date, time, location, description, imagePath, attendee_emails }=newEvent;
        const params=[name, date, time, location, description, imagePath, attendee_emails];
        const result=await executeAndHandle('createEvent', sql.INSERT, params);
        return {id: result.insertId, ...newEvent};
    },
    async getAll(){   //2:Read all=> retrieve all events
        const rows=await executeAndHandle('getAllEvents', sql.SELECT_ALL);
        return rows;
    },
    async findById(id){   // read one => single event by id
        const rows=await executeAndHandle('findEventById', sql.SELECT_ONE, [id]);
        return rows.length ? rows[0] : null;
    },
    async updateById(id, eventData){   //3:update => modify existing event by id
        const existingEvent=await this.findById(id);
        if(!existingEvent) return{affectedRows:0};
        const{ name, date, time, location, description, image_path, attendee_emails }=eventData;
        const params=[name, date, time, location, description, image_path, attendee_emails, id];
        const result=await executeAndHandle('updateEventById', sql.UPDATE, params);
        if (result.affectedRows > 0 && existingEvent.image_path && existingEvent.image_path !== image_path) {
            deleteImageFile(existingEvent.image_path);
        }
        return result;
    },
    async remove(id){   //4: delete=> remove event by id
        const existingEvent = await this.findById(id);
        if (!existingEvent) return { affectedRows: 0 }; 

        const result = await executeAndHandle('deleteEventById', sql.DELETE, [id]);
        if (result.affectedRows > 0 && existingEvent.image_path) {
            deleteImageFile(existingEvent.image_path);
        }
        return result;
    }
};
module.exports=Event;