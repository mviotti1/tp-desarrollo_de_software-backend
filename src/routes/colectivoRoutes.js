import express from "express"
//aca iria los import del colectivo controller, service y repo
import { ColectivoController } from "../controllers/colectivoController.js" 
import { colectivoSchema } from "./dtos/crearColectivoDto.js";


const colectivoController = new ColectivoController() 
const router = express.Router()

router.route('/')
    .post(validadorBody(colectivoSchema),(req,res,next) => {
        colectivoController.create(req,res,next);
    })

export default router