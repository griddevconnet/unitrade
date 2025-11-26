const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
dotenv.config();

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

// Explicitly handle preflight OPTIONS for CORS
app.options('/sendVerificationEmail', cors({ origin: true }));

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

app.post('/sendVerificationEmail', async (req, res) => {
  try {
    // Log the incoming request
    console.log('Received request:', {
      method: req.method,
      headers: req.headers,
      body: req.body,
      query: req.query
    });

    // Validate request body
    if (!req.body || !req.body.email || !req.body.code) {
      return res.status(400).json({ 
        success: false,
        error: 'Missing required parameters: email and code are required' 
      });
    }

    const { email, code } = req.body;

    // Validate email format
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ 
        success: false,
        error: 'Invalid email address format' 
      });
    }

    // Email template
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'UniTrade Account Verification Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #2c3e50;">UniTrade Account Verification</h2>
          <p>Dear User,</p>
          <p>Thank you for registering with UniTrade! Please use the verification code below to complete your account setup:</p>
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #2c3e50; margin: 0;">${code}</h3>
          </div>
          <p>This code will expire in 30 minutes. If you did not request this verification code, please ignore this email.</p>
          <p>Best regards,<br>The UniTrade Team</p>
        </div>
      `
    };

    // Send email with retry logic
    let retries = 3;
    let lastError;
    
    while (retries > 0) {
      try {
        await transporter.sendMail(mailOptions);
        console.log('Verification email sent successfully to:', email);
        return res.status(200).json({ 
          success: true, 
          message: 'Verification code sent successfully' 
        });
      } catch (emailError) {
        lastError = emailError;
        console.error(`Email sending attempt ${4 - retries} failed:`, emailError);
        retries--;
        if (retries > 0) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }
    }
    
    throw lastError || new Error('Failed to send verification email after multiple attempts');
  } catch (error) {
    console.error('Error in sendVerificationEmail:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to send verification email',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Export the Express app as a Firebase Cloud Function
exports.api = functions.https.onRequest(app);
