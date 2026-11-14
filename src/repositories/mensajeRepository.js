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

    //no hay un "todos": cada uno ve los suyos, asi que el filtro es parte de la consulta
    obtenerPorColectivoPaginado(idColectivo, page, limit){
        return paginar(this.model, {id_colectivo: idColectivo, eliminado: false}, page, limit);
    }

    obtenerPorColaboradoraPaginado(idColaboradora, page, limit){
        return paginar(this.model, {id_colaboradora: idColaboradora, eliminado: false}, page, limit);
    }
}
