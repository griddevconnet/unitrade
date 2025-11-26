const functions = require('firebase-functions');

exports.testEnv = functions.https.onRequest((req, res) => {
  res.send({
    emailUser: process.env.EMAIL_USER,
    emailPassword: process.env.EMAIL_PASSWORD ? '***' : 'Not set',
    envLoaded: process.env.NODE_ENV !== undefined
  });
});
