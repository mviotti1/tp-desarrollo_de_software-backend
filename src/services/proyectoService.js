import { Proyecto } from "../domain/proyecto.js"
import { Notificacion } from "../domain/notificacion.js"
import { ProyectoRepository } from "../repositories/proyectoRepository.js";
import { ConflictError, NotFoundError } from "../errors/AppError.js";
import { PerfilService } from "../services/perfilService.js"
import { ColaboradoraService } from "../services/colaboradoraService.js"
import { NotificacionService } from "../services/notificacionService.js"

export class ProyectoService {
    constructor({
        proyectoRepository = new ProyectoRepository(),
        perfilService = new PerfilService(),
        colaboradoraService = new ColaboradoraService(),
        notificacionService = new NotificacionService()
    } = {}) {
        this.proyectoRepository = proyectoRepository;
        this.perfilService = perfilService;
        this.colaboradoraService = colaboradoraService;
        this.notificacionService = notificacionService;
    }

    crear(datosProyecto, id_colectivo) {
        return this.validarProyecto(datosProyecto)
            .then(() => {
                const proyecto = new Proyecto(
                    datosProyecto.titulo,
                    datosProyecto.descripcion,
                    id_colectivo,
                    false,
                    datosProyecto.perfilesRequeridos
                )
                return this.proyectoRepository.guardar(proyecto)
                    .then(guardado =>
                        /*
                        avisar a las colaboradoras compatibles es consecuencia del alta, pero
                        que falle un aviso no tiene por que hacerla fallar: se loguea y sigue
                        */
                        this.notificarProyectoNuevo(guardado)
                            .catch(error => console.error("Fallaron las notificaciones del proyecto nuevo", error))
                            .then(() => guardado)
                    )
            })
    }

    /*
    proyecto nuevo: por cada perfil que pide se buscan las colaboradoras que lo cumplen.
    una misma colaboradora puede cumplir varios perfiles del proyecto, y el texto del aviso
    no nombra el perfil, asi que recibe uno solo
    */
    notificarProyectoNuevo(proyecto){
        return this.obtenerPerfiles(proyecto._id)
            .then(perfiles => Promise.all(
                perfiles.map(perfil => this.colaboradoraService.obtenerCompatiblesConPerfil(perfil))
            ))
            .then(porPerfil => Promise.all(
                porPerfil.flat()
                    //cumplir dos perfiles del proyecto no son dos avisos: queda la primera aparicion
                    .filter((colaboradora, indice, todas) =>
                        todas.findIndex(otra => otra._id.equals(colaboradora._id)) === indice)
                    .filter(colaboradora => colaboradora.aceptaNotificaciones !== false)
                    .map(colaboradora => this.notificacionService.crearParaColaboradora(
                        colaboradora._id,
                        Notificacion.deProyectoCompatible(proyecto.titulo)
                    ))
            ))
    }

    //los perfiles se crean sueltos (POST /perfiles) antes que el proyecto, asi que ya se pueden validar
    validarProyecto(datosProyecto) {
        return this.perfilService.validarExistencia(datosProyecto.perfilesRequeridos)
    }

    obtenerTodos(filtro_cuentaGit){
        const proyectos = filtro_cuentaGit
            ? this.colaboradoraService.obtenerPorCuentaGit(filtro_cuentaGit)
                .then(colaboradora => this.perfilService.perfilesCubiertosPorHabilidades(colaboradora.habilidades))
                .then(perfiles => this.obtenerProyectosPorPerfiles(perfiles.map(perfil => perfil._id)))
            : this.proyectoRepository.obtenerTodos()

        return proyectos.then(proyectos => proyectos.map(proyecto => this.toDTO(proyecto)))
    }

    obtenerPorColectivo(idColectivo){
        return this.proyectoRepository.obtenerPorColectivoConPerfiles(idColectivo)
    }

    obtenerPorId(proyectoId){
        return this.proyectoRepository.obtenerPorId(proyectoId)
            .then(proyecto => {
                if(!proyecto || proyecto.eliminado){
                    throw new NotFoundError(`No existe el proyecto con id ${proyectoId}`)
                }
                return proyecto
            })
    }

    cambiarEstado(colectivo, idProyecto, nuevoEstado){
        return this.obtenerPorId(idProyecto)
            .then(proyecto => this.efectuarCambioEstado(colectivo, proyecto, nuevoEstado))
    }

    efectuarCambioEstado(colectivo, proyecto, nuevoEstado){
        if (!proyecto.id_colectivo.equals(colectivo._id)) {
            throw new NotFoundError(`El proyecto ${proyecto.titulo} no existe para el colectivo ${colectivo.nombre}`);
        }
        if (proyecto.finalizado) {
            throw new ConflictError(`${proyecto.titulo} está finalizado. No se puede modificar`);
        }
        return this.proyectoRepository.actualizarEstado(proyecto._id, nuevoEstado)
    }

    estaFinalizado(idProyecto){
        return this.obtenerPorId(idProyecto)
            .then(proyecto => proyecto.finalizado)
    }

    obtenerPerfiles(idProyecto){
        return this.obtenerPorId(idProyecto)
            .then(() => this.proyectoRepository.obtenerPerfiles(idProyecto))
            .then(proyecto => proyecto.perfilesRequeridos)
    }

    obtenerPerfilesDTO(idProyecto){
        return this.obtenerPerfiles(idProyecto)
            .then(perfiles => perfiles.map(perfil => this.perfilService.toDTO(perfil)))
    }

    //asociar y desasociar no crean ni borran perfiles, solo tocan el array de referencias del proyecto
    asociarPerfil(idProyecto, idPerfil){
        return this.obtenerPorId(idProyecto)
            .then(() => this.perfilService.obtenerPorId(idPerfil))
            .then(() => this.proyectoRepository.asociarPerfil(idProyecto, idPerfil))
            .then(proyecto => this.toDTO(proyecto))
    }

    desasociarPerfil(idProyecto, idPerfil){
        return this.obtenerPorId(idProyecto)
            .then(() => this.proyectoRepository.desasociarPerfil(idProyecto, idPerfil))
            .then(proyecto => this.toDTO(proyecto))
    }

    obtenerProyectosPorPerfiles(perfiles_ids){
        return this.proyectoRepository.obtenerProyectosPorPerfiles(perfiles_ids)
    }

    toDTO(proyecto){
        return {
            _id: proyecto._id,
            titulo: proyecto.titulo,
            descripcion: proyecto.descripcion,
            id_colectivo: proyecto.id_colectivo,
            finalizado: proyecto.finalizado,
            perfilesRequeridos: (proyecto.perfilesRequeridos || []).map(perfil =>
                perfil && perfil.descripcion ? this.perfilService.toDTO(perfil) : perfil
            ),
            porcentajeConcrecion: proyecto.porcentajeConcrecion,
            logros: proyecto.logros,
            enlaceSistema: proyecto.enlaceSistema,
            enlaceCodigoFuente: proyecto.enlaceCodigoFuente,
        }
    }
}
