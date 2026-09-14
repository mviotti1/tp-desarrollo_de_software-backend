import express from 'express';
import dotenv from "dotenv"
import z from "zod" 
import router from "./routes/router.js"

dotenv.config();

const app = express();
app.use(express.json())
app.use(cors())
app.use(router)

const port = process.env.PORT || 3000
const host = 'localhost'

app.listen(port, host, () =>{
    console.log("Servidor corriendo!")
})

app.get("/healthcheck", (request, response) => {
    response.status(200).json({
        status: "ok",
        timestamp: new Date().toISOString(),
    })
})