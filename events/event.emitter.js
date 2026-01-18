//importing eventemitter from events
const EventEmitter=require('events');
const emailService=require('../services/email.service');  //importing email services from notification
const eventEmitter=new EventEmitter();

eventEmitter.on('eventCreated', (eventData)=>{
    console.log(`[Event Emitter] Event Created: ${eventData.name}(ID: ${eventData.id})`);  //loging the event details in the console
    console.log(`[Event Emitter] Attendee emails: "${eventData.attendee_emails}"`);
    const subject=`New Event Scheduled: ${eventData.name}`;  //email subject line
   //email body
    const htmlBody=`
    <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
            <h2 style="color: #1e40af;">You're Invited!</h2>
            <p>A new event, <strong>${eventData.name}</strong>, has been scheduled.</p>
            <ul style="list-style: none; padding: 0;">
                <li style="margin-bottom: 5px;"><strong>Date:</strong> ${new Date(eventData.date).toDateString()}</li>
                <li style="margin-bottom: 5px;"><strong>Time:</strong> ${eventData.time.substring(0, 5)}</li>
                <li style="margin-bottom: 5px;"><strong>Location:</strong> ${eventData.location}</li>
            </ul>
            <h3 style="color: #333;">Description:</h3>
            <p style="white-space: pre-wrap;">${eventData.description}</p>
            <p style="margin-top: 20px; font-size: 0.9em; color: #666;">This is an automated notification from the Event Portal.</p>
        </div>
    `;
    emailService.sendNotificationEmail(eventData.attendee_emails, subject, htmlBody);  //send notification
});

// Send email when an event is updated
eventEmitter.on('eventUpdated', (eventData) => {
    console.log(`[Event Emitter] Event Updated: ${eventData.name}(ID: ${eventData.id})`);
    console.log(`[Event Emitter] Attendee emails: "${eventData.attendee_emails}"`);
    const subject = `Event Updated: ${eventData.name}`;
    const htmlBody = `
    <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
            <h2 style="color: #1e40af;">Event Updated</h2>
            <p>The event <strong>${eventData.name}</strong> has been updated. Here are the new details:</p>
            <ul style="list-style: none; padding: 0;">
                <li style="margin-bottom: 5px;"><strong>Date:</strong> ${new Date(eventData.date).toDateString()}</li>
                <li style="margin-bottom: 5px;"><strong>Time:</strong> ${eventData.time.substring(0, 5)}</li>
                <li style="margin-bottom: 5px;"><strong>Location:</strong> ${eventData.location}</li>
            </ul>
            <h3 style="color: #333;">Description:</h3>
            <p style="white-space: pre-wrap;">${eventData.description}</p>
            <p style="margin-top: 20px; font-size: 0.9em; color: #666;">This is an automated notification from the Event Portal.</p>
        </div>
    `;
    emailService.sendNotificationEmail(eventData.attendee_emails, subject, htmlBody);
});
module.exports = eventEmitter;