import { Colaboracion } from "../domain/colaboracion.js"
import { ColaboracionRepository } from "../repositories/colaboracionRepository.js";
import { ProyectoService } from "../services/proyectoService.js";
import { ColaboradoraService } from "../services/colaboradoraService.js";
import { ConflictError, NotFoundError, UnprocessableEntityError } from "../errors/AppError.js"

export class ColaboracionService {
    constructor({
        colaboracionRepository = new ColaboracionRepository(),
        proyectoService = new ProyectoService(),
        colaboradoraService = new ColaboradoraService()
    } = {}) {
        this.colaboracionRepository = colaboracionRepository;
        this.proyectoService = proyectoService;
        this.colaboradoraService = colaboradoraService;
    }

    //si el proyecto o la colaboradora no existen, obtenerPorId y obtenerPorCuentaGit
    //ya rechazan con NotFoundError y el error sube hasta el errorHandler
    crear(datosColaboracion) {
        return Promise.all([
            this.proyectoService.obtenerPorId(datosColaboracion.proyectoId),
            this.colaboradoraService.obtenerPorCuentaGit(datosColaboracion.cuentaGit)
        ])
            .then(([proyecto, colaboradora]) =>
                this.validarColaboracion(proyecto, datosColaboracion.perfilId, colaboradora)
                    .then(() => {
                        const colaboracion = new Colaboracion(
                            proyecto._id,
                            datosColaboracion.perfilId,
                            colaboradora._id,
                            datosColaboracion.anonima
                        )
                        return this.colaboracionRepository.guardar(colaboracion)
                            .then(colaboracion => this.toDTO(colaboracion))
                    })
            )
    }

    /*
    la colaboracion nace de una postulacion a UN perfil, asi que se valida ese y no
    "alguno del proyecto": quien se postulo a backend cumpliendo solo frontend no entra.
    obtenerPerfiles trae los perfiles vigentes del proyecto, asi que el find cubre de una
    vez los dos casos de 404: un perfil de otro proyecto y uno que fue dado de baja
    */
    validarColaboracion(proyecto, idPerfil, colaboradora) {
        if (proyecto.finalizado){
            return Promise.reject(new ConflictError(`El proyecto ${proyecto._id} está finalizado`))
        }
        return this.proyectoService.obtenerPerfiles(proyecto._id)
            .then(perfiles => {
                const perfil = perfiles.find(perfil => perfil._id.equals(idPerfil))
                if(!perfil){
                    throw new NotFoundError(`El perfil ${idPerfil} no está asociado al proyecto ${proyecto._id}`)
                }
                if(!colaboradora.tieneTodasLasHabilidades(perfil.habilidadesRequeridas)){
                    throw new UnprocessableEntityError(
                        `La colaboradora ${colaboradora.cuentaGit} no tiene todas las habilidades requeridas del perfil ${idPerfil}`
                    )
                }
                return this.colaboracionRepository.obtener(proyecto._id, colaboradora._id)
            })
            .then(colaboracionExistente => {
                if(colaboracionExistente){
                    throw new ConflictError(`La colaboradora ${colaboradora.cuentaGit} ya está anotada en el proyecto ${proyecto._id}`)
                }
            })
    }

    /*
    la baja es logica: la colaboracion deja de aparecer en los listados pero queda el
    registro. devuelve la entidad y no el DTO a proposito, porque quien la llama necesita
    el id_colaboradora para liberar el cupo y el DTO lo esconde si la colaboracion es anonima
    */
    eliminar(idColaboracion) {
        return this.obtenerPorId(idColaboracion)
            .then(() => this.colaboracionRepository.eliminar(idColaboracion))
    }

    obtenerPorId(idColaboracion) {
        return this.colaboracionRepository.obtenerPorId(idColaboracion)
            .then(colaboracion => {
                if(!colaboracion || colaboracion.eliminado){
                    throw new NotFoundError(`No existe la colaboración con id ${idColaboracion}`)
                }
                return colaboracion
            })
    }

    //una colaboracion anonima figura, pero sin indicar quien la hizo
    filtrarVistaPublica(colaboraciones){
        return colaboraciones.map(colaboracion => this.toDTO(colaboracion))
    }

    obtenerTodos(){
        return this.colaboracionRepository.obtenerTodos()
            .then(colaboraciones => this.filtrarVistaPublica(colaboraciones))
    }

    obtenerPorProyecto(proyectoId){
        return this.proyectoService.obtenerPorId(proyectoId)
            .then(proyecto => this.colaboracionRepository.obtenerPorProyecto(proyecto._id))
            .then(colaboraciones => this.filtrarVistaPublica(colaboraciones))
    }

    //la colaboradora se identifica por cuentaGit, pero la colaboracion guarda su _id
    obtenerPorColaboradora(cuentaGitColaboradora){
        return this.colaboradoraService.obtenerPorCuentaGit(cuentaGitColaboradora)
            .then(colaboradora => this.colaboracionRepository.obtenerPorColaboradora(colaboradora._id))
            .then(colaboraciones => colaboraciones.filter(colaboracion => !colaboracion.anonima))
            .then(colaboraciones => this.filtrarVistaPublica(colaboraciones))
    }

    toDTO(colaboracion){
        return {
            _id: colaboracion._id,
            id_proyecto: colaboracion.id_proyecto,
            id_perfil: colaboracion.id_perfil,
            id_colaboradora: colaboracion.anonima ? null : colaboracion.id_colaboradora,
            anonima: colaboracion.anonima,
        }
    }
}
