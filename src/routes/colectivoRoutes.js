import express from "express"
//aca iria los import del colectivo controller, service y repo
import { ColectivoController } from "../controllers/colectivoController.js" 


const colectivoController = new ColectivoController() 
const router = express.Router()

router.route('/')
    .post((req,res,next) => colectivoController.create(req,res,next))

export default router