import { Colaboradora } from "../domain/colaboradora.js"
import { Notificacion } from "../domain/notificacion.js"
import { ColaboradoraRepository } from "../repositories/colaboradoraRepository.js";
import { PerfilService } from "../services/perfilService.js";
import { HabilidadService } from "../services/habilidadService.js"
import { ProyectoService } from "../services/proyectoService.js";
import { NotificacionService } from "../services/notificacionService.js";
import { UsuarioService } from "../services/usuarioService.js";
import { NotFoundError } from "../errors/AppError.js"
import { ROL_COLABORADORA } from "../domain/usuario.js"

export class ColaboradoraService {
    constructor({
        colaboradoraRepository = new ColaboradoraRepository(),
        habilidadService = new HabilidadService(),
        perfilService = new PerfilService(),
        notificacionService = new NotificacionService(),
        proyectoService = new ProyectoService(),
        usuarioService = new UsuarioService()
    } = {}) {
        this.colaboradoraRepository = colaboradoraRepository;
        this.habilidadService = habilidadService;
        this.perfilService = perfilService;
        this.notificacionService = notificacionService;
        this.proyectoService = proyectoService;
        this.usuarioService = usuarioService;
    }

    /*
    el registro es el alta de la colaboradora y la de sus credenciales. el nombre de usuario
    se valida antes de escribir nada, asi el caso frecuente (nombre tomado) no deja una
    colaboradora colgada
    */
    crear(datosColaboradora) {
        return this.usuarioService.validarDisponible(this.nombreDeUsuarioDe(datosColaboradora))
            //del front llegan codigos de habilidad, el schema guarda ObjectId
            .then(() => this.habilidadService.resolverCodigos(datosColaboradora.habilidades))
            .then(habilidades => {
                const colaboradora = new Colaboradora(
                    datosColaboradora.nombreFantasia,
                    datosColaboradora.cuentaGit,
                    datosColaboradora.nombre,
                    datosColaboradora.apellido,
                    habilidades,
                    datosColaboradora.pronombres,
                    datosColaboradora.presentacion,
                    datosColaboradora.aceptaNotificaciones
                )
                return this.colaboradoraRepository.guardar(colaboradora)
                    .then(guardada => this.registrarCredenciales(guardada, datosColaboradora))
                    .then(guardada =>
                        /*
                        avisar a los colectivos compatibles es consecuencia del alta, pero
                        que falle un aviso no tiene por que hacerla fallar: se loguea y sigue
                        */
                        this.notificarColaboradoraNueva(guardada)
                            .catch(error => console.error("Fallaron las notificaciones de la colaboradora nueva", error))
                            .then(() => this.toDTO(guardada))
                    )
            })
    }

    //la cuenta git ya la identifica en todo el sistema, asi que es el usuario por defecto
    nombreDeUsuarioDe(datosColaboradora) {
        return datosColaboradora.usuario || datosColaboradora.cuentaGit
    }

    /*
    el usuario se crea despues de la colaboradora porque necesita su _id. si eso falla (dos
    registros simultaneos chocando contra el indice unico), se le da de baja: una
    colaboradora a la que nadie puede entrar no le sirve a nadie.
    va antes de las notificaciones a proposito: si el alta no se completa, no se avisa nada
    */
    registrarCredenciales(colaboradora, datosColaboradora) {
        return this.usuarioService.crear({
            usuario: this.nombreDeUsuarioDe(datosColaboradora),
            password: datosColaboradora.password,
            rol: ROL_COLABORADORA,
            id_duenio: colaboradora._id,
        })
            .then(() => colaboradora)
            .catch(error =>
                this.colaboradoraRepository.eliminar(colaboradora._id)
                    .then(() => {
                        throw error
                    })
            )
    }

    obtenerTodos(filtro_id_perfil){
        const colaboradoras = filtro_id_perfil
            ? this.perfilService.obtenerPorId(filtro_id_perfil)
                .then(perfil => this.obtenerCompatiblesConPerfil(perfil))
            : this.colaboradoraRepository.obtenerTodos()

        return colaboradoras.then(colaboradoras => colaboradoras.map(colaboradora => this.toDTO(colaboradora)))
    }

    /*
    las que tienen todas las habilidades requeridas del perfil. devuelve las entidades y no
    DTOs porque proyectoService necesita el _id y el aceptaNotificaciones de cada una para
    avisarles. la regla de compatibilidad queda en un solo lugar: la usan el
    GET /colaboradoras?id_perfil y las notificaciones automaticas de un proyecto nuevo
    */
    obtenerCompatiblesConPerfil(perfil){
        return this.colaboradoraRepository.obtenerPorHabilidades(perfil.habilidadesRequeridas)
    }

    obtenerPorCuentaGit(cuentaGitColaboradora){
        return this.colaboradoraRepository.obtenerPorCuentaGit(cuentaGitColaboradora)
            .then(colaboradora => {
                if(!colaboradora){
                    throw new NotFoundError(`No existe la colaboradora con cuenta git ${cuentaGitColaboradora}`)
                }
                return colaboradora
            })
    }

    obtenerPorId(idColaboradora){
        return this.colaboradoraRepository.obtenerPorId(idColaboradora)
            .then(colaboradora => {
                if(!colaboradora || colaboradora.eliminado){
                    throw new NotFoundError(`No existe la colaboradora con id ${idColaboradora}`)
                }
                return colaboradora
            })
    }

    /*
    colaboradora nueva: se buscan los perfiles que cubre con sus habilidades y despues los
    proyectos que piden alguno de esos perfiles. el aviso lo recibe el colectivo del
    proyecto y nombra el perfil, asi que va uno por cada par (proyecto, perfil)
    */
    notificarColaboradoraNueva(colaboradora){
        return this.perfilService.perfilesCubiertosPorHabilidades(colaboradora.habilidades)
            .then(perfiles => {
                if(perfiles.length === 0){
                    return []//sin perfiles compatibles no hace falta buscar proyectos
                }
                return this.proyectoService.obtenerProyectosPorPerfiles(perfiles.map(perfil => perfil._id))
                    .then(proyectos => Promise.all(
                        proyectos
                            .filter(proyecto => !proyecto.finalizado)//avisar de un proyecto cerrado es ruido
                            .flatMap(proyecto => this.perfilesCubiertosDe(proyecto, perfiles)
                                .map(perfil => this.notificacionService.crearParaColectivo(
                                    proyecto.id_colectivo,
                                    Notificacion.deColaboradoraCompatible(
                                        colaboradora.cuentaGit, perfil.descripcion, proyecto.titulo
                                    )
                                ))
                            )
                    ))
            })
    }

    //de los perfiles que la colaboradora cubre, los que este proyecto pide
    perfilesCubiertosDe(proyecto, perfiles){
        return perfiles.filter(perfil =>
            proyecto.perfilesRequeridos.some(idPerfil => idPerfil.equals(perfil._id))
        )
    }

    //el array de notificaciones es de la colaboradora: la escritura pasa por su service
    agregarNotificacion(idColaboradora, idNotificacion){
        return this.colaboradoraRepository.agregarNotificacion(idColaboradora, idNotificacion)
    }

    toDTO(colaboradora){
        return {
            _id: colaboradora._id,
            nombreFantasia: colaboradora.nombreFantasia,
            cuentaGit: colaboradora.cuentaGit,
            nombre: colaboradora.nombre,
            apellido: colaboradora.apellido,
            habilidades: colaboradora.habilidades,
            pronombres: colaboradora.pronombres,
            presentacion: colaboradora.presentacion,
            aceptaNotificaciones: colaboradora.aceptaNotificaciones,
        }
    }
}
