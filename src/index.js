import express from 'express';
import dotenv from "dotenv"
// import z from "zod" 
import cors from "cors"
import router from "./routes/router.js"
import { validadorBody } from "./middlewares/validadorBody.js"
import { notFoundHandler } from "./middlewares/notFoundHandler.js"
import { errorLogger } from "./middlewares/errorLogger.js"
import { errorHandler } from "./middlewares/errorHandler.js"

dotenv.config();

const app = express();
app.use(express.json())
app.use(cors())

app.get("/healthcheck", (request, response) => {
    response.status(200).json({
        status: "ok",
        timestamp: new Date().toISOString(),
    })
})

app.use(router) 
// app.use(validadorBody)
app.use(notFoundHandler)
app.use(errorLogger)
app.use(errorHandler)

const port = process.env.PORT || 3000
const host = process.env.HOST || 'localhost'

app.listen(port, host, () => {
    console.log(`Servidor corriendo en http://${host}:${port}`)
})

export default app