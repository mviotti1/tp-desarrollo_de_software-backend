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

    //para la busqueda por texto: los colectivos cuyo nombre coincide
    idsPorNombre(regex){
        return this.model.find({nombre: regex, eliminado: false}).distinct('_id');
    }

    obtenerPorId(id){
        return this.model.findById(id);
    }

    /*
    runValidators porque findByIdAndUpdate no corre las validaciones del schema por defecto:
    sin eso el update se saltearia los required y el enum que el alta si respeta
    */
    actualizar(id, cambios){
        return this.model.findByIdAndUpdate(id, cambios, {new: true, runValidators: true});
    }

    eliminar(id){
        return this.model.findByIdAndUpdate(id, {eliminado: true}, {new: true});
    }

    //$addToSet para no referenciar dos veces la misma notificacion
    agregarNotificacion(id, idNotificacion){
        return this.model.findByIdAndUpdate(id, {$addToSet: {notificaciones: idNotificacion}}, {new: true});
    }
}
