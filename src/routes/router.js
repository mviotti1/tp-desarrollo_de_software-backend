import express from "express"
import colectivoRouter from "./colectivoRoutes.js"

const router = express.Router()

router.use('/colectivos', colectivoRouter)

export default router