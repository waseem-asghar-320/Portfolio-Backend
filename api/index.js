const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5
});
app.use('/api/contact', limiter);

// Check if environment variables exist
if (!process.env.EMAIL_PASS) {
    console.error('ERROR: EMAIL_PASS environment variable is missing!');
}

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER || 'waseemrana8819@gmail.com',
        pass: process.env.EMAIL_PASS
    }
});

app.post('/api/contact', async (req, res) => {
    const { name, email, subject, message } = req.body;
    
    if (!name || !email || !subject || !message) {
        return res.status(400).json({ 
            success: false, 
            error: 'All fields are required' 
        });
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ 
            success: false, 
            error: 'Invalid email format' 
        });
    }
    
    try {
        const mailToYou = {
            from: `"${name}" <${email}>`,
            to: 'waseemrana8819@gmail.com',
            subject: `Portfolio Contact: ${subject}`,
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: #4299e1; color: white; padding: 10px 20px; border-radius: 5px; }
                        .content { padding: 20px; background: #f7fafc; border-radius: 5px; margin-top: 10px; }
                        .field { margin-bottom: 15px; }
                        .label { font-weight: bold; color: #4299e1; }
                        .message { background: white; padding: 10px; border-radius: 5px; margin-top: 5px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h2>New Contact Message</h2>
                        </div>
                        <div class="content">
                            <div class="field">
                                <div class="label">Name:</div>
                                <div>${name}</div>
                            </div>
                            <div class="field">
                                <div class="label">Email:</div>
                                <div><a href="mailto:${email}">${email}</a></div>
                            </div>
                            <div class="field">
                                <div class="label">Subject:</div>
                                <div>${subject}</div>
                            </div>
                            <div class="field">
                                <div class="label">Message:</div>
                                <div class="message">${message.replace(/\n/g, '<br>')}</div>
                            </div>
                        </div>
                    </div>
                </body>
                </html>
            `,
            text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\nMessage: ${message}`,
            replyTo: email
        };
        
        await transporter.sendMail(mailToYou);
        
        // Send auto-reply to the person who contacted you
        const autoReply = {
            from: '"Waseem Rana" <waseemrana8819@gmail.com>',
            to: email,
            subject: `Thank you for your message!`,
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: #4299e1; color: white; padding: 10px 20px; border-radius: 5px; }
                        .content { padding: 20px; background: #f7fafc; border-radius: 5px; margin-top: 10px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h2>Thank You for Contacting Me!</h2>
                        </div>
                        <div class="content">
                            <p>Dear ${name},</p>
                            <p>Thank you for reaching out to me through my portfolio website.</p>
                            <p>I have received your message regarding "<strong>${subject}</strong>" and will get back to you within 24-48 hours.</p>
                            <p>Best regards,<br>Waseem Rana</p>
                        </div>
                    </div>
                </body>
                </html>
            `,
            text: `Thank you for contacting me!\n\nI have received your message regarding "${subject}" and will get back to you within 24-48 hours.\n\nBest regards,\nWaseem Rana`
        };
        
        await transporter.sendMail(autoReply);
        
        res.json({ success: true, message: 'Message sent successfully' });
        
    } catch (error) {
        console.error('Email error:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to send message. Please try again.' 
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({ message: 'Portfolio Backend API is running' });
});

module.exports = app;