import express from "express"
import { UbicacionController } from "../controllers/ubicacionController.js"


const ubicacionController = new UbicacionController()
const router = express.Router()

router.route('/provincias')
    .get(ubicacionController.obtenerProvincias)

router.route('/localidades')
    .get(ubicacionController.obtenerLocalidades)

export default router