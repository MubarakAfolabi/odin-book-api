require("dotenv").config();
const express = require("express");
const session = require("express-session");
const passport = require("./configs/passport.js");

const app = express();

app.use(express.json());

app.use(
  session({
    secret: "change-this-to-a-long-random-string",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // set to true in production (HTTPS only)
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24, // 1 day
    },
  }),
);

app.use(passport.initialize());
app.use(passport.session());
app.get("/", (req, res) => {
  res.send("hello world");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, (err) => {
  if (err) throw err;
  console.log(`server is listening on port ${PORT}`);
});
