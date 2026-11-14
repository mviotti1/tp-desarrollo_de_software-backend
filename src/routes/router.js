import express from "express"
import authRouter from "./authRouter.js"
import colectivoRouter from "./colectivoRouter.js"
import colaboradoraRouter from "./colaboradoraRouter.js"
import proyectoRouter from "./proyectoRouter.js"
import perfilRouter from "./perfilRouter.js"
import habilidadRouter from "./habilidadRouter.js"
import colaboracionRouter from "./colaboracionRouter.js"
import mensajeRouter from "./mensajeRouter.js"
import notificacionRouter from "./notificacionRouter.js"
import ubicacionRouter from "./ubicacionRouter.js"

const router = express.Router()

//el login reparte el token con el que se entra al resto
router.use('/login', authRouter)

router.use('/colectivos', colectivoRouter)
router.use('/colaboradoras', colaboradoraRouter) 
router.use('/proyectos', proyectoRouter)
router.use('/perfiles', perfilRouter)
router.use('/habilidades', habilidadRouter)
router.use('/colaboraciones', colaboracionRouter)
router.use('/mensajes', mensajeRouter)
//las notificaciones son las de quien pregunta: el dueño sale del token y no de la ruta
router.use('/notificaciones', notificacionRouter)
router.use('/ubicaciones', ubicacionRouter)


export default router