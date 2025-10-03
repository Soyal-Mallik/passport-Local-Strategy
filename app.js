require('dotenv').config();
const express = require('express');
const app = express();
const cors = require('cors');
const ejs = require('ejs');
require("./config/database");
require("./config/passport");
const User = require('./models/user.model');
const bcrypt = require('bcrypt');
const saltRounds = 10;
const passport = require('passport');
const session = require('express-session');
const MongoStore = require('connect-mongo');
app.use(cors());
app.set('view engine', 'ejs');
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('trust proxy', 1) // trust first proxy
app.use(session({
  secret: 'keyboard cat',
  resave: false,
  saveUninitialized: true,
  store: MongoStore.create({
  mongoUrl: process.env.MONGO_URL,
  collectionName: 'sessions',
  }),
  //cookie: { secure: true }
}));

app.use(passport.initialize());
app.use(passport.session());

// HOME ROUTE
app.get('/', (req, res) => {
  res.render("index");
});

//REGISTER ROUTE : GET
app.get('/register', (req, res) => {
  res.render("register");
});
//REGISTER ROUTE : POST
app.post('/register', async (req, res) => {
   try {
    const user = await User.findOne({ username: req.body.username });
    if (user) {
      return res.status(400).send("User already exists");
    }
    bcrypt.hash(req.body.password, saltRounds, async (err, hash) => {
      const newUser = new User({
      username: req.body.username,
      password: hash
      });
    await newUser.save();
    res.redirect("/login");
    console.log(newUser);
    });
    
   } catch (error) {
    res.status(500).send(error.message);
   }
});

const checkLooggedIn = (req, res, next) =>{
  if(req.isAuthenticated()){
    return res.redirect("/profile");
  }
  next();
}
//LOGIN ROUTE : GET
app.get('/login', checkLooggedIn, (req, res) => {
  res.render("login");
});
//LOGIN ROUTE : POST
app.post('/login', passport.authenticate('local', { failureRedirect: '/login', successRedirect: '/profile', failureFlash: true }),
);
const checkAuthenticated = (req, res, next) =>{
  if(req.isAuthenticated()){
    return next();
  }
  res.redirect("/login");
}
//PROFILE PROTECTED ROUTE : GET
app.get('/profile', checkAuthenticated, (req, res) => {
  res.render("profile");
});
//LOGOUT ROUTE : GET
app.get('/logout', (req, res) => {
  try {
    req.logout((err) => {
      if (err) { 
        return next(err); 
      }
      res.redirect("/");
    });
  } catch (error) {
    res.status(500).send(error.message);
  }
});
module.exports = app;