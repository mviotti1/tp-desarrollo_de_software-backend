import express from "express"
//aca iria los import del colab controller, service y repo
import { ColaboradoraController } from "../controllers/colaboradoraController.js" 


const colaboradoraController = new ColaboradoraController() 
const router = express.Router()

router.route('/')
    .post((req,res,next) => colaboradoraController.create(req,res,next))

export default router