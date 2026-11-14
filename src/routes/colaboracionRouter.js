import express from "express"
import { ColaboracionController } from "../controllers/colaboracionController.js"


const colaboracionController = new ColaboracionController()
const router = express.Router()

router.route('/')
    .get(colaboracionController.obtenerTodos)

//desanotar: lo usan los dos lados, el colectivo y la propia colaboradora
router.route('/:id')
    .delete(colaboracionController.eliminar)

export default router
