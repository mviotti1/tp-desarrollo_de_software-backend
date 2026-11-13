import express from "express"
import { ColaboracionController } from "../controllers/colaboracionController.js"


const colaboracionController = new ColaboracionController()
const router = express.Router()

router.route('/')
    .get(colaboracionController.obtenerTodos)

export default router
