import { ProyectoModel } from "../schemas/proyectoSchema.js"
import { paginar } from "./paginacion.js"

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
            porcentajeConcrecion: proyecto.porcentajeConcrecion,
            logros: proyecto.logros,
            enlaceSistema: proyecto.enlaceSistema,
            enlaceCodigoFuente: proyecto.enlaceCodigoFuente,
        })
    }

    obtenerTodos(){
        return this.model.find({eliminado: false});
    }

    //el listado de GET /proyectos, de a una pagina (mas nuevos primero)
    obtenerTodosPaginado(page, limit){
        return paginar(this.model, {eliminado: false}, page, limit);
    }

    //GET /proyectos?compatibles=true: los que piden alguno de esos perfiles, sin finalizar, de a una pagina
    obtenerPorPerfilesPaginado(perfiles_ids, page, limit){
        return paginar(this.model, {perfilesRequeridos: {$in: perfiles_ids}, finalizado: false, eliminado: false}, page, limit);
    }

    obtenerPorId(id){
        return this.model.findById(id);
    }

    //runValidators es para que verifique que cumple con el schema
    actualizarEstado(id, finalizado){
        return this.model.findByIdAndUpdate(id, {finalizado: finalizado}, {new: true, runValidators: true});
    }

    //$addToSet en vez de $push, para no asociar dos veces el mismo perfil
    asociarPerfil(idProyecto, idPerfil){
        return this.model.findByIdAndUpdate(idProyecto, {$addToSet: {perfilesRequeridos: idPerfil}}, {new: true});
    }

    //$pull elimina del array perfilesRequeridos todos los elementos que matcheen con idPerfil
    desasociarPerfil(idProyecto, idPerfil){
        return this.model.findByIdAndUpdate(idProyecto, {$pull: {perfilesRequeridos: idPerfil}}, {new: true});
    }

    //Trae al proyecto, su campo 'perfilesRequeridos' lo popula (reemplaza ids por objetos reales). Solo popula a los que no esten eliminados
    obtenerPerfiles(idProyecto){
        return this.model.findById(idProyecto).populate({path: 'perfilesRequeridos', match: {eliminado: false}});
    }

    //los proyectos de un colectivo con sus perfiles populados, sin los eliminados
    obtenerPorColectivoConPerfiles(idColectivo){
        return this.model.find({id_colectivo: idColectivo, eliminado: false})
            .populate({path: 'perfilesRequeridos', match: {eliminado: false}});
    }

    //lo mismo, de a una pagina (mas nuevos primero): es lo que se responde en GET /colectivos/:id/proyectos
    obtenerPorColectivoPaginado(idColectivo, page, limit){
        return paginar(this.model, {id_colectivo: idColectivo, eliminado: false}, page, limit,
            undefined, {path: 'perfilesRequeridos', match: {eliminado: false}});
    }

    eliminar(id){
        return this.model.findByIdAndUpdate(id, {eliminado: true}, {new: true});
    }

    //$in y no $all: alcanza con que el proyecto pida alguno de los perfiles que matchearon
    obtenerProyectosPorPerfiles(perfiles_ids) {
        return this.model.find({perfilesRequeridos: {$in: perfiles_ids}, eliminado: false});
    }
}
