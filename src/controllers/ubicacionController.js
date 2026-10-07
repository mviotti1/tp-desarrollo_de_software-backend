import { ubicacionServiceCompartido } from "../services/ubicacionService.js";


export class UbicacionController {
    constructor({
        ubicacionService = ubicacionServiceCompartido
    } = {}) {
        this.ubicacionService = ubicacionService;
    }
    obtenerProvincias = (req,res,next) => {
        return this.ubicacionService.obtenerTodasProvincias()
            .then(provincias =>
                res.status(200).json({ status: "success", data: provincias })
            )
    }

    obtenerLocalidades = (req,res,next) => {
        return this.ubicacionService.obtenerTodasLocalidades()
            .then(localidades =>
                res.status(200).json({ status: "success", data: localidades })
            )
    }
}
