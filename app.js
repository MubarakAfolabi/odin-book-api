require("dotenv").config();
const express = require("express");
const session = require("express-session");
const passport = require("./configs/passport.js");
const { PrismaSessionStore } = require("@quixo3/prisma-session-store");
const prisma = require("./prisma/prisma.js");
const cors = require("cors");
const authRouter = require("./routers/authRouter.js");
const userRouter = require("./routers/userRouter.js");
const postRouter = require("./routers/postRouter.js");
const peopleRouter = require("./routers/peopleRouter.js");
const notificationRouter = require("./routers/notificationRouter.js");
const chatRouter = require("./routers/chatRouter.js");
const exploreRouter = require("./routers/exploreRouter.js");
const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set("trust proxy", 1);

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: new PrismaSessionStore(prisma, {
      checkPeriod: 2 * 60 * 1000,
      dbRecordIdIsSessionId: true,
      dbRecordIdFunction: undefined,
    }),
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // set to true in production (HTTPS only)
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 1000 * 60 * 60 * 24, // 1 day
    },
  }),
);

app.use(passport.initialize());
app.use(passport.session());

app.use("/api", authRouter);
app.use("/api", userRouter);
app.use("/api", postRouter);
app.use("/api", peopleRouter);
app.use("/api", notificationRouter);
app.use("/api", chatRouter);
app.use("/api", exploreRouter);

const PORT = process.env.PORT || 3000;

app.listen(PORT, (err) => {
  if (err) throw err;
  console.log(`server is listening on port ${PORT}`);
});
