import { ColectivoModel } from "../schemas/colectivoSchema.js"
import { paginar } from "./paginacion.js"

export class ColectivoRepository {
    constructor() {
        this.model = ColectivoModel
    }

    guardar(colectivo) {
        return this.model.create({
            nombre: colectivo.nombre,
            descripcion: colectivo.descripcion,
            ubicacion: colectivo.ubicacion,
            tipo: colectivo.tipo,
        })
    }

    obtenerTodos(){
        return this.model.find({eliminado: false});
    }

    //la pagina que se le responde al cliente: el skip, el limit y el total los hace Mongo
    obtenerTodosPaginado(page, limit){
        return paginar(this.model, {eliminado: false}, page, limit);
    }

    obtenerPorId(id){
        return this.model.findById(id);
    }

    eliminar(id){
        return this.model.findByIdAndUpdate(id, {eliminado: true}, {new: true});
    }
}
