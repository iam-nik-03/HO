const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const passport = require('passport');
const { check, validationResult } = require('express-validator');
const User = require('../models/User');

// Login Page
router.get('/login', (req, res) => {
  res.render('auth/login', { 
    title: 'Login',
    error: req.flash('error')[0] 
  });
});

// Login Handler
router.post('/login', [
  check('username').notEmpty().withMessage('Username is required'),
  check('password').notEmpty().withMessage('Password is required')
], passport.authenticate('local', {
  failureRedirect: '/auth/login',
  failureFlash: true
}), (req, res) => {
  // After successful password auth, proceed to 2FA
  res.redirect('/auth/verify-2fa');
});

// 2FA Verification Page
router.get('/verify-2fa', (req, res) => {
  if (!req.isAuthenticated()) return res.redirect('/auth/login');
  
  // Generate new temp secret if none exists
  if (!req.session.temp2FASecret) {
    const secret = speakeasy.generateSecret({ length: 20 });
    req.session.temp2FASecret = secret.base32;
    
    // Generate QR Code URL for Google Authenticator
    QRCode.toDataURL(secret.otpauth_url, (err, data_url) => {
      res.render('auth/verify-2fa', {
        title: 'Two-Factor Authentication',
        qrCode: data_url,
        secret: secret.base32,
        error: req.flash('error')[0]
      });
    });
  } else {
    res.render('auth/verify-2fa', {
      title: 'Two-Factor Authentication',
      error: req.flash('error')[0]
    });
  }
});

router.get('/verify-2fa', (req, res) => {
    // Generate QR code only if user is setting up 2FA for the first time
    if (req.user && !req.user.twoFactorSecret) {
      const secret = speakeasy.generateSecret({ name: `YourApp:${req.user.email}` });
      
      // Generate QR code as data URL
      QRCode.toDataURL(secret.otpauth_url, (err, qrCode) => {
        if (err) {
          console.error('QR code generation failed:', err);
          return res.redirect('/auth/login');
        }
        
        // Save the secret temporarily (you'll save it permanently after verification)
        req.session.temp2FASecret = secret.base32;
        
        // Render the template with both secret and QR code
        res.render('auth/verify-2fa', { 
          qrCode, 
          secret: secret.base32,
          user: req.user 
        });
      });
    } else {
      // For regular 2FA verification (not initial setup)
      res.render('auth/verify-2fa', { 
        qrCode: null, // Explicitly set to null when not needed
        user: req.user 
      });
    }
  });
// Biometric Verification Page
router.get('/verify-biometric', (req, res) => {
  if (!req.isAuthenticated() || !req.session.twoFactorVerified) {
    return res.redirect('/auth/login');
  }
  res.render('auth/verify-biometric', { 
    title: 'Biometric Verification',
    error: req.flash('error')[0] 
  });
});

// Biometric Verification Handler (Mock - would integrate with WebAuthn in real app)
router.post('/verify-biometric', (req, res) => {
  // In a real app, this would verify with WebAuthn API
  // For demo, we'll just simulate success
  req.session.biometricVerified = true;
  res.redirect('/');
});

// Logout
router.get('/logout', (req, res) => {
  req.logout();
  req.session.destroy();
  res.redirect('/auth/login');
});

module.exports = router;