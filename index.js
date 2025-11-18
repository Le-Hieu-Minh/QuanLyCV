const express = require("express");
const bodyParser = require('body-parser')
const cors = require('cors')
const cookieParser = require('cookie-parser')
require('dotenv').config();

const database = require('./config/database');



const router = require('./api/v1/Routers/index.router');

const app = express();
const port = process.env.PORT;
database.connect();
//parse application/json
app.use(bodyParser.json())

//cors
app.use(cors())

//cookie-parser
app.use(cookieParser())

// router
router(app);


app.listen(port, () => {
  console.log(`App listening on port ${port}`);
});