import { ColaboradoraModel } from "../schemas/colaboradoraSchema.js"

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
}
