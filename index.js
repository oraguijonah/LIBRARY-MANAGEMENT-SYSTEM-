const env = require("dotenv")
env.config()
const express = require("express");
require("./db")

const userRouter = require("./routes/userRouter")
const bookRouter = require("./routes/bookRouter")
const borrowRouter = require("./routes/borrowRouter")

const app = express();
app.use(express.json());
app.use(userRouter)
app.use(bookRouter)
app.use(borrowRouter)

app.get("/", (req, res) => { res.send("xup bro how's work today, did u people arrange store today?") });

// multer err handling
app.use((err, req, res, next) => {
    console.log(err.code || err.message);

    if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ message: `${err.field} is too large` });
    }
    //   if (err.code === "BIG FILE") {
    //     return res.status(400).json({ message: `${err.code}, only images are allowed` });
    //   }
    if (err.code === "BIG FILE") {
        return res.status(400).json({ message: err.message });
    }
    // Catch-all so Express never hangs on unexpected errors
    return res.status(500).json({ message: err.message || "Internal server error" });
});

app.listen(2027, () => { console.log("My app is running on port 2027") });