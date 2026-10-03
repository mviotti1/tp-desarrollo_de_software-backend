import express from "express"
import colectivoRouter from "./colectivoRouter.js"
import colaboradoraRouter from "./colaboradoraRouter.js"
import proyectoRouter from "./proyectoRouter.js"
import habilidadRouter from "./habilidadRouter.js"

const router = express.Router()

router.use('/colectivos', colectivoRouter)
router.use('/colaboradoras', colaboradoraRouter)
router.use('/proyectos', proyectoRouter)
router.use('/habilidades', habilidadRouter)


export default router