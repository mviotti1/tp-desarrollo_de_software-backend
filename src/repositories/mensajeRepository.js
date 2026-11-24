import { MensajeModel } from "../schemas/mensajeSchema.js"
import { paginar } from "./paginacion.js"

/*
la mensajeria muestra de quien es cada mensaje: el nombre del colectivo y el nombre de fantasia
de la colaboradora. el select trae solo eso, asi no viaja ningun dato de contacto
*/
const NOMBRES = [
    { path: 'id_colectivo', select: 'nombre' },
    { path: 'id_colaboradora', select: 'nombreFantasia' },
]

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

    /*
    no hay un "todos": cada uno ve los suyos, asi que el filtro es parte de la consulta.
    condicionTexto es la parte de ?q= que arma el service (o nada)
    */
    obtenerPorColectivoPaginado(idColectivo, page, limit, condicionTexto){
        return paginar(this.model, {id_colectivo: idColectivo, eliminado: false, ...condicionTexto},
            page, limit, undefined, NOMBRES);
    }

    obtenerPorColaboradoraPaginado(idColaboradora, page, limit, condicionTexto){
        return paginar(this.model, {id_colaboradora: idColaboradora, eliminado: false, ...condicionTexto},
            page, limit, undefined, NOMBRES);
    }
}
