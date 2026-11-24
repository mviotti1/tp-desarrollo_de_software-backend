import { ProyectoModel } from "../schemas/proyectoSchema.js"
import { paginar } from "./paginacion.js"

//los perfiles de cada proyecto, sin los dados de baja
const PERFILES = { path: 'perfilesRequeridos', match: { eliminado: false } }
//el nombre del colectivo, para el catalogo: solo ese campo
const COLECTIVO = { path: 'id_colectivo', select: 'nombre' }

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

    /*
    el listado de GET /proyectos, de a una pagina (mas nuevos primero). las condiciones las arma
    el service (compatibles, abiertos, texto); aca se suma que no este dado de baja. viene con
    los perfiles completos (sin los dados de baja), asi el catalogo no tiene que bajar todos
    los perfiles del sistema para mostrar que busca cada proyecto
    */
    buscarPaginado(condiciones, page, limit){
        const filtro = {eliminado: false, ...(condiciones.length > 0 ? {$and: condiciones} : {})}
        return paginar(this.model, filtro, page, limit, undefined, [PERFILES, COLECTIVO]);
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
        return this.model.findById(idProyecto).populate(PERFILES);
    }

    //los proyectos de un colectivo con sus perfiles populados, sin los eliminados
    obtenerPorColectivoConPerfiles(idColectivo){
        return this.model.find({id_colectivo: idColectivo, eliminado: false})
            .populate(PERFILES);
    }

    //lo mismo, de a una pagina (mas nuevos primero): es lo que se responde en GET /colectivos/:id/proyectos
    obtenerPorColectivoPaginado(idColectivo, page, limit){
        return paginar(this.model, {id_colectivo: idColectivo, eliminado: false}, page, limit,
            undefined, PERFILES);
    }

    eliminar(id){
        return this.model.findByIdAndUpdate(id, {eliminado: true}, {new: true});
    }

    //$in y no $all: alcanza con que el proyecto pida alguno de los perfiles que matchearon
    obtenerProyectosPorPerfiles(perfiles_ids) {
        return this.model.find({perfilesRequeridos: {$in: perfiles_ids}, eliminado: false});
    }
}
