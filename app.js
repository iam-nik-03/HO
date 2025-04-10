const express = require('express');
const mongoose = require('mongoose');
const passport = require('passport');
const session = require('express-session');
const LocalStrategy = require('passport-local').Strategy;
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const flash = require('connect-flash');
const cookieParser = require('cookie-parser');
const { check, validationResult } = require('express-validator');
const path = require('path'); // <-- new
const authRoutes = require('./routes/authRoutes');

const app = express();

// Set view engine and views path
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));


// -------- MongoDB Connection --------
mongoose.connect('mongodb://127.0.0.1:27017/optical_shop', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB connected successfully'))
.catch((err) => console.error('❌ MongoDB connection error:', err));

// -------- User Model --------
const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  password: { type: String, required: true },
  twoFactorSecret: { type: String } // Optional for 2FA
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

// -------- Middleware --------
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use(session({
  secret: 'yourSecretKey',
  resave: false,
  saveUninitialized: false
}));

app.use(flash()); // 🔥 Must be after session

// Make flash messages available in all views
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.error = req.flash('error'); // Passport sets this on failure
  next();
});

app.use(passport.initialize());
app.use(passport.session());

// -------- Rate Limiting --------
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: 'Too many login attempts. Please try again later.'
});

// -------- Passport Configuration --------
passport.use(new LocalStrategy(async (username, password, done) => {
  try {
    const user = await User.findOne({ username });
    if (!user) return done(null, false, { message: 'Incorrect username' });

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return done(null, false, { message: 'Incorrect password' });

    return done(null, user);
  } catch (err) {
    return done(err);
  }
}));

passport.serializeUser((user, done) => done(null, user.id));

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err);
  }
});

// -------- Routes --------
app.get("/", (req, res) => {
  if (req.isAuthenticated() && req.session.twoFactorVerified) {
    return res.render("index", { title: "Optical Shop Dashboard" });
  }
  res.redirect("/auth/login");
});

app.use("/auth", authLimiter, authRoutes);
// -------- Add Default Admin User (One-time Setup) --------
(async () => {
  const existingUser = await User.findOne({ username: 'admin' });
  if (!existingUser) {
    const hashedPassword = await bcrypt.hash('password123', 10); // Hash the password
    const newUser = new User({
      username: 'admin',
      password: 787856,
      twoFactorSecret: null // or generate if needed
    });
    await newUser.save();
    console.log('✅ Default admin user created (username: admin, password: password123)');
  } else {
    console.log('ℹ️ Default admin user already exists');
  }
})();

// -------- Start Server --------
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
