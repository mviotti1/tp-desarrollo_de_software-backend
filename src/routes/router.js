import express from "express"
import colectivoRouter from "./colectivoRouter.js"
import colaboradoraRouter from "./colaboradoraRouter.js"
import proyectoRouter from "./proyectoRouter.js"
import perfilRouter from "./perfilRouter.js"
import habilidadRouter from "./habilidadRouter.js"
import colaboracionRouter from "./colaboracionRouter.js"
import ubicacionRouter from "./ubicacionRouter.js"
import notificacionRouter from "./notificacionRouter.js"

const router = express.Router()

router.use('/colectivos', colectivoRouter)
router.use('/colaboradoras', colaboradoraRouter) 
router.use('/proyectos', proyectoRouter)
router.use('/perfiles', perfilRouter)
router.use('/habilidades', habilidadRouter)
router.use('/colaboraciones', colaboracionRouter)
router.use('/ubicaciones', ubicacionRouter)
router.use('/notificaciones', notificacionRouter)


export default router