const nodeMailer = require('nodemailer');
const emailConfig = require('../config/email.config'); 
const notificationService = require('./notification.service');
//transporter setup
const transporter = nodeMailer.createTransport({
    host: emailConfig.HOST,
    port: emailConfig.PORT,
    secure: emailConfig.SECURE,
    auth: {
        user: emailConfig.USER,
        pass: emailConfig.PASS,
    },
});
const SENDER_EMAIL = emailConfig.USER || 'noreply@eventportal.com';
//validate reciever of the email
exports.sendNotificationEmail=async (recipientEmails, subject, htmlBody) => {
    const recipients = (recipientEmails || '').split(',').map(email => email.trim()).filter(email => email.length>0);
    if (recipients.length === 0) {
        const msg = '[Email Service] No valid recipient emails provided. Skipping email sending.';
        console.log(msg);
        notificationService.add({ type: 'info', message: 'No valid recipient emails provided. Skipping email sending.' });
        return;
    }
    const mailOptions = {
        from: `Event Portal <${SENDER_EMAIL}>`,
        to: recipients.join(', '),
        subject: subject,
        html: htmlBody,
    };
    try {
        const info = await transporter.sendMail(mailOptions);
        const successMsg = `Notification email sent: ${info.messageId} to ${recipients.length} recipient(s).`;
        console.log(successMsg);
        notificationService.add({ type: 'success', message: `Email sent to ${recipients.length} recipient(s).` });
    }catch(error){
        console.error("ERROR sending notification email", error);
        notificationService.add({ type: 'error', message: `Failed to send email: ${error.message}` });
    }
};

    