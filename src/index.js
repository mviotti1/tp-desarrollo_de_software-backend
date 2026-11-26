import express from 'express';
import dotenv from "dotenv"
import fs from "node:fs"
import swaggerUi from "swagger-ui-express"
import { Server } from "./server.js"
import router from "./routes/router.js"
import { ColectivoController } from "./controllers/colectivoController.js"
import { PostulacionController } from "./controllers/postulacionController.js"
import './schedulers/ubicacionesSyncScheduler.js'
import { MongoDBClient } from "./config/database.js"

dotenv.config();

const port = process.env.PORT || 3000
const host = process.env.HOST || 'localhost'

const server = new Server(express(), port, host)

//express.json() y cors() los pone el constructor del Server

server.app.get("/healthcheck", (request, response) => {
    response.status(200).json({
        status: "ok",
        timestamp: new Date().toISOString(),
    })
})

const apiDocs = JSON.parse(fs.readFileSync(new URL("../swagger-output.json", import.meta.url), "utf8"))
server.app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(apiDocs))

//los controllers de los routers ya convertidos a factory se registran aca
server.setController(ColectivoController, new ColectivoController())
server.setController(PostulacionController, new PostulacionController())

server.addRoute(router)
//configureRoutes cierra con notFoundHandler, errorLogger y errorHandler
server.configureRoutes()

await MongoDBClient.connect()

server.launch()

export default server.app
