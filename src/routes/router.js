import express from "express"
import colectivoRouter from "./colectivoRoutes.js"
import colaboradorasRouter from "./colaboradorasRoutes.js"

const router = express.Router()

router.use('/colectivos', colectivoRouter)
router.use('/colaboradoras', colaboradorasRouter)

export default router