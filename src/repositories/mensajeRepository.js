import { MensajeModel } from "../schemas/mensajeSchema.js"
import { paginar } from "./paginacion.js"

export class MensajeRepository {
    constructor() {
        this.model = MensajeModel
    }

    guardar(mensaje) {
        return this.model.create({
            id_colectivo: mensaje.id_colectivo,
            id_colaboradora: mensaje.id_colaboradora,
            contenido: mensaje.contenido,
        })
    }

    obtenerTodosPaginado(page, limit){
        return paginar(this.model, {eliminado: false}, page, limit);
    }
}
