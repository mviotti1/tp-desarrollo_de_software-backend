import { ProyectoModel } from "../schemas/proyectoSchema.js"

export class ProyectoRepository {
    constructor() {
        this.model = ProyectoModel
    }

    guardar(proyecto) {
        return this.model.create({
            titulo: proyecto.titulo,
            descripcion: proyecto.descripcion,
            id_colectivo: proyecto.id_colectivo,
            finalizado: proyecto.finalizado,
            perfilesRequeridos: proyecto.perfilesRequeridos,
        })
    }

    obtenerTodos(){
        return this.model.find({eliminado: false});
    }

    obtenerPorId(id){
        return this.model.findById(id);
    }

    actualizarEstado(id, finalizado){
        return this.model.findByIdAndUpdate(id, {finalizado: finalizado}, {new: true, runValidators: true});
    }

    //$addToSet en vez de $push, para no asociar dos veces el mismo perfil
    asociarPerfil(idProyecto, idPerfil){
        return this.model.findByIdAndUpdate(idProyecto, {$addToSet: {perfilesRequeridos: idPerfil}}, {new: true});
    }

    desasociarPerfil(idProyecto, idPerfil){
        return this.model.findByIdAndUpdate(idProyecto, {$pull: {perfilesRequeridos: idPerfil}}, {new: true});
    }

    //match para que no devuelva los perfiles dados de baja logica
    obtenerPerfiles(idProyecto){
        return this.model.findById(idProyecto).populate({path: 'perfilesRequeridos', match: {eliminado: false}});
    }

    eliminar(id){
        return this.model.findByIdAndUpdate(id, {eliminado: true}, {new: true});
    }
}
