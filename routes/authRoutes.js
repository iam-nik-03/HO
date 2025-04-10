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

// 2FA Verification Handler
router.post('/verify-2fa', [
  check('token').notEmpty().withMessage('Verification code is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    req.flash('error', errors.array()[0].msg);
    return res.redirect('/auth/verify-2fa');
  }

  try {
    const verified = speakeasy.totp.verify({
      secret: req.session.temp2FASecret,
      encoding: 'base32',
      token: req.body.token,
      window: 1
    });

    if (verified) {
      // Save 2FA secret to user if it's their first time
      if (!req.user.twoFactorSecret) {
        req.user.twoFactorSecret = req.session.temp2FASecret;
        await req.user.save();
      }
      
      req.session.twoFactorVerified = true;
      delete req.session.temp2FASecret;
      return res.redirect('/');
    } else {
      req.flash('error', 'Invalid verification code');
      return res.redirect('/auth/verify-2fa');
    }
  } catch (err) {
    console.error(err);
    req.flash('error', 'Error verifying code');
    return res.redirect('/auth/verify-2fa');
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