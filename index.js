const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
require("dotenv").config();
const expressSession = require("express-session");
const connectFlash = require("connect-flash");
const models = require("./models");

// App Config
const app = express();
const port = process.env.PORT;

// View Engine Setup
app.set("views", "views");
app.set("view engine", "ejs");

// Middleware
app.use(cors());
app.use(connectFlash());
app.use(
  expressSession({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
  })
);
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use("/public", express.static("public"));

// Routes
const webRoutes = require("./routes/webRoutes");
const apiRoutes = require("./routes/apiRoutes");

app.use("/", webRoutes);
app.use("/api", apiRoutes);

// Listening on PORT
models.sequelize.sync().then((result) => {
  // Listening on PORT
  app.listen(port, () => console.log("Listening on port " + port));
});
