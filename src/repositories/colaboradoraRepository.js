import { ColaboradoraModel } from "../schemas/colaboradoraSchema.js"
import { paginar } from "./paginacion.js"

export class ColaboradoraRepository {
    constructor() {
        this.model = ColaboradoraModel
    }

    guardar(colaboradora) {
        return this.model.create({
            nombreFantasia: colaboradora.nombreFantasia,
            cuentaGit: colaboradora.cuentaGit,
            nombre: colaboradora.nombre,
            apellido: colaboradora.apellido,
            habilidades: colaboradora.habilidades,
            pronombres: colaboradora.pronombres,
            presentacion: colaboradora.presentacion,
            aceptaNotificaciones: colaboradora.aceptaNotificaciones,
        })
    }

    obtenerTodos(){
        return this.model.find({eliminado: false});
    }

    //para la busqueda por texto: las colaboradoras cuyo nombre de fantasia coincide
    idsPorNombre(regex){
        return this.model.find({nombreFantasia: regex, eliminado: false}).distinct('_id');
    }

    obtenerPorId(id){
        return this.model.findById(id);
    }

    obtenerPorCuentaGit(cuentaGitColaboradora){
        return this.model.findOne({cuentaGit: cuentaGitColaboradora, eliminado: false});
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

    //un perfil sin habilidadesRequeridas lo cumple cualquiera, pero $all con lista vacia no matchea nada
    obtenerPorHabilidades(habilidadesRequeridas) {
        if (!habilidadesRequeridas || habilidadesRequeridas.length === 0) {
            return this.obtenerTodos();
        }
        return this.model.find({habilidades: {$all: habilidadesRequeridas}, eliminado: false});
    }

    /*
    las que cumplen alguno de varios perfiles, de a una pagina. cada elemento de
    listasDeHabilidades son las requeridas de un perfil; una sola consulta con $or es lo que
    permite paginar (con una consulta por perfil habria que juntar todo antes de cortar).
    misma regla que obtenerPorHabilidades: un perfil sin requeridas lo cumple cualquiera, y
    en un $or eso es la condicion vacia
    */
    obtenerCompatiblesPaginado(listasDeHabilidades, page, limit, condicionTexto){
        const condiciones = listasDeHabilidades.map(habilidades =>
            habilidades && habilidades.length > 0 ? {habilidades: {$all: habilidades}} : {}
        )
        //el texto (?q=) es otro $or, asi que los dos van juntos en un $and
        const filtro = condicionTexto
            ? {eliminado: false, $and: [{$or: condiciones}, condicionTexto]}
            : {eliminado: false, $or: condiciones}
        return paginar(this.model, filtro, page, limit)
    }
}
