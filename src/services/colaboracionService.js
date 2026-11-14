import { Colaboracion } from "../domain/colaboracion.js"
import { ColaboracionRepository } from "../repositories/colaboracionRepository.js";
import { ProyectoService } from "../services/proyectoService.js";
import { ColaboradoraService } from "../services/colaboradoraService.js";
import { ConflictError, NotFoundError, UnprocessableEntityError, ForbiddenError } from "../errors/AppError.js"
import { ROL_COLECTIVO } from "../domain/usuario.js"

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
    eliminar(usuario, idColaboracion) {
        return this.obtenerPorId(idColaboracion)
            .then(colaboracion => this.validarQuienDesanota(usuario, colaboracion))
            .then(() => this.colaboracionRepository.eliminar(idColaboracion))
    }

    /*
    desanotar lo pueden hacer los dos lados, pero cada uno sobre lo suyo: la colaboradora
    sobre su colaboracion y el colectivo sobre las de sus proyectos. cualquier otro es 403.
    es el "en ambos casos esta accion es permanente" del enunciado: justamente por eso no
    puede dispararla alguien que no es parte
    */
    validarQuienDesanota(usuario, colaboracion) {
        if(usuario.rol === ROL_COLECTIVO){
            return this.proyectoService.validarDuenio(colaboracion.id_proyecto, usuario.id)
        }
        return this.colaboradoraService.obtenerPorCuentaGit(usuario.cuentaGit)
            .then(colaboradora => {
                if(!colaboracion.id_colaboradora.equals(colaboradora._id)){
                    throw new ForbiddenError(
                        `La colaboración ${colaboracion._id} no es de ${usuario.cuentaGit}`
                    )
                }
            })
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

    filtrarVistaPublica(colaboraciones){
        return colaboraciones.map(colaboracion => this.toDTOPublico(colaboracion))
    }

    /*
    las del colectivo son las de todos sus proyectos. ve quien es cada una, incluso las
    anonimas: ya tuvo sus datos al aceptar la postulacion, y lo que el enunciado esconde es
    la identidad en la plataforma, no ante quien la acepto
    */
    obtenerPorColectivo(idColectivo){
        return this.proyectoService.obtenerPorColectivo(idColectivo)
            .then(proyectos => this.colaboracionRepository.obtenerPorProyectos(
                proyectos.map(proyecto => proyecto._id)
            ))
            .then(colaboraciones => colaboraciones.map(colaboracion => this.toDTO(colaboracion)))
    }

    obtenerPorProyecto(proyectoId){
        return this.proyectoService.obtenerPorId(proyectoId)
            .then(proyecto => this.colaboracionRepository.obtenerPorProyecto(proyecto._id))
            .then(colaboraciones => this.filtrarVistaPublica(colaboraciones))
    }

    /*
    la colaboradora se identifica por cuentaGit, pero la colaboracion guarda su _id.
    son las propias, asi que estan todas: lo anonimo la esconde de los demas, no de ella misma
    */
    obtenerPorColaboradora(cuentaGitColaboradora){
        return this.colaboradoraService.obtenerPorCuentaGit(cuentaGitColaboradora)
            .then(colaboradora => this.colaboracionRepository.obtenerPorColaboradora(colaboradora._id))
            .then(colaboraciones => colaboraciones.map(colaboracion => this.toDTO(colaboracion)))
    }

    /*
    el DTO completo, para quien tiene derecho a saber quien es: ella misma, y el colectivo del
    proyecto, que ya tuvo sus datos al aceptar la postulacion
    */
    toDTO(colaboracion){
        return {
            _id: colaboracion._id,
            id_proyecto: colaboracion.id_proyecto,
            id_perfil: colaboracion.id_perfil,
            id_colaboradora: colaboracion.id_colaboradora,
            anonima: colaboracion.anonima,
        }
    }

    /*
    la vista publica de la plataforma: la colaboracion anonima figura igual, pero sin decir
    quien la hizo. es el unico lugar donde la identidad se esconde
    */
    toDTOPublico(colaboracion){
        const dto = this.toDTO(colaboracion)
        if(colaboracion.anonima){
            dto.id_colaboradora = null
        }
        return dto
    }
}
