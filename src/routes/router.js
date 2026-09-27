import express from "express"
import colectivoRouter from "./colectivoRoutes.js"

const router = express.Router()

router.use('/colectivos', colectivoRouter)


// esto de aca abajo seguro que esta mal
const port = process.env.PORT || 3000
const host = 'localhost'

router.listen(port, host, () =>{
    console.log("Servidor corriendo!")
})

router.get("/healthcheck", (request, response) => {
    response.status(200).json({
        status: "ok",
        timestamp: new Date().toISOString(),
    })
})

export default router