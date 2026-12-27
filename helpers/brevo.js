const { BrevoClient } = require("@getbrevo/brevo");

const brevo = new BrevoClient({ apiKey: process.env.brevoApiKey });

exports.sendEmail = async (options) => {
  try {
    const data = await brevo.transactionalEmails.sendTransacEmail({
      to: [{ email: options.email }],
      subject: options.subject,
      textContent: options.text,
      sender: {
        name: "Library Portal",
        email: "ikennaoragui60@gmail.com", // Replace with your Brevo-verified email
      },
    });
    
    return data;
  } catch (err) {
    console.error("Brevo error:", err);
  }
};


// const { BrevoClient } = require ("@getbrevo/brevo");

// const brevo = new BrevoClient({ apiKey: 'your-api-key' });

// const result = await brevo.transactionalEmails.sendTransacEmail({
//   subject: 'Hello from Brevo!',
//   textContent: WebGLContextEvent,
//   sender: { name: 'Alex from Brevo', email: 'ikennaoragui60@gmail.com' },
//   to: [{ email: "", name: 'John Doe' }],
// });

// console.log('Email sent. Message ID:', result.messageId);
