import express from "express"
import { ColaboracionController } from "../controllers/colaboracionController.js"
import { autenticar } from "../middlewares/autenticar.js"


const colaboracionController = new ColaboracionController()
const router = express.Router()

//el listado es el de quien pregunta: la colaboradora las suyas, el colectivo las de sus proyectos
router.route('/')
    .get(autenticar, colaboracionController.obtenerTodos)

//desanotar: lo usan los dos lados, el colectivo y la propia colaboradora
router.route('/:id')
    .delete(autenticar, colaboracionController.eliminar)

export default router
