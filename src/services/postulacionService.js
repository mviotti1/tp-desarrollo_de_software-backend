import { Postulacion } from "../domain/postulacion.js"
import { motivoCierre } from "../domain/perfil.js"
import { PostulacionRepository } from "../repositories/postulacionRepository.js";
import { ConflictError, NotFoundError } from "../errors/AppError.js";
import { PerfilService } from "./perfilService.js";
import { ProyectoService } from "./proyectoService.js";
import { HabilidadService } from "./habilidadService.js";
import { ColaboracionService } from "./colaboracionService.js";
import { ColaboradoraService } from "./colaboradoraService.js";

const mismoId = (id, otroId) =>
    id && typeof id.equals === "function" ? id.equals(otroId) : String(id) === String(otroId)

export class PostulacionService {
    constructor({
        postulacionRepository = new PostulacionRepository(),
        perfilService = new PerfilService(),
        proyectoService = new ProyectoService(),
        habilidadService = new HabilidadService(),
        colaboracionService = new ColaboracionService(),
        colaboradoraService = new ColaboradoraService()
    } = {}) {
        this.postulacionRepository = postulacionRepository;
        this.perfilService = perfilService;
        this.proyectoService = proyectoService;
        this.habilidadService = habilidadService;
        this.colaboracionService = colaboracionService;
        this.colaboradoraService = colaboradoraService;
    }

    /*
    quien se postula es quien manda el request: la cuentaGit sale del token y por eso viaja
    como parametro aparte y ya no en el body. asi nadie puede postular a otra persona
    */
    crear(cuentaGit, idProyecto, idPerfil, datosPostulacion) {
        return this.validarPostulacion(idProyecto, idPerfil, cuentaGit)
            .then(() => this.habilidadService.resolverCodigos(datosPostulacion.habilidades))
            .then(habilidades => {
                const postulacion = new Postulacion(
                    idPerfil,
                    habilidades,
                    cuentaGit,
                    idProyecto,
                    datosPostulacion.anonima
                )
                return this.postulacionRepository.guardar(postulacion)
                    .then(postulacion => this.toDTO(postulacion))
            })
    }

    /*
    GET /colectivos/:id/postulaciones: las postulaciones de todos los proyectos del colectivo,
    paginadas y opcionalmente filtradas por estado (la bandeja pide ?estado=pendiente). cada una
    trae el proyecto y el perfil con sus nombres; el resto del DTO es el de siempre, asi que la
    cuentaGit de las pendientes sigue oculta. que el colectivo sea el del token lo valida el
    controller
    */
    obtenerDeColectivo(idColectivo, estado, page, limit){
        return this.proyectoService.obtenerPorColectivo(idColectivo)
            .then(proyectos => {
                if(proyectos.length === 0){
                    return { data: [], page, limit, total: 0, totalPages: 0 }
                }
                const filtro = {
                    id_proyecto: { $in: proyectos.map(proyecto => proyecto._id) },
                    ...(estado ? { estado } : {}),
                }
                return this.postulacionRepository.obtenerTodosPaginado(filtro, page, limit)
                    .then(({ documentos, ...paginacion }) => ({
                        data: documentos.map(postulacion => {
                            const proyecto = proyectos.find(item => mismoId(item._id, postulacion.id_proyecto))
                            const perfil = (proyecto?.perfilesRequeridos || [])
                                .find(item => item && mismoId(item._id, postulacion.id_perfil))
                            return {
                                ...this.toDTO(postulacion),
                                proyecto: proyecto ? { _id: proyecto._id, titulo: proyecto.titulo } : null,
                                perfil: perfil ? { _id: perfil._id, descripcion: perfil.descripcion } : null,
                            }
                        }),
                        ...paginacion
                    }))
            })
    }

    validarPostulacion(idProyecto, idPerfil, cuentaGit) {
        return Promise.all([
            this.proyectoService.buscarPorId(idProyecto),
            this.perfilService.obtenerPorId(idPerfil),
            //la colaboradora tiene que existir: antes el problema recien aparecia cuando
            //el colectivo intentaba aceptar, y la postulacion quedaba trabada
            this.colaboradoraService.obtenerPorCuentaGit(cuentaGit)
        ])
            .then(([proyecto, perfil]) => {
                if(proyecto.finalizado){
                    throw new ConflictError(`El proyecto ${proyecto._id} está finalizado. No acepta postulaciones`)
                }
                if(!(proyecto.perfilesRequeridos || []).some(id => mismoId(id, idPerfil))){
                    throw new NotFoundError(`El perfil ${idPerfil} no está asociado al proyecto ${idProyecto}`)
                }
                //la regla de busqueda abierta vive en el dominio: la comparte la busqueda de compatibles
                const motivo = motivoCierre(perfil)
                if(motivo === 'cerradas'){
                    throw new ConflictError(`Las postulaciones del perfil ${idPerfil} están cerradas`)
                }
                if(motivo === 'vencida'){
                    throw new ConflictError(`Las postulaciones del perfil ${idPerfil} cerraron el ${new Date(perfil.fechaFinPostulaciones).toISOString()}`)
                }
            })
            .then(() => this.validarQueNoEsteYaPostulada(idProyecto, idPerfil, cuentaGit))
    }

    /*
    no se puede postular dos veces al mismo perfil del mismo proyecto. una rechazada o una
    cancelada no bloquean: puede volver a intentarlo, que es lo que corresponde despues de
    un rechazo o de una baja
    */
    validarQueNoEsteYaPostulada(idProyecto, idPerfil, cuentaGit) {
        return this.postulacionRepository.obtenerTodos({ id_proyecto: idProyecto, id_perfil: idPerfil, cuentaGit })
            .then(postulaciones => {
                const vigente = postulaciones.find(postulacion =>
                    postulacion.estado === 'pendiente' || postulacion.estado === 'aceptada')
                if(vigente){
                    throw new ConflictError(
                        `La colaboradora ${cuentaGit} ya tiene una postulación ${vigente.estado} para el perfil ${idPerfil}`
                    )
                }
            })
    }

    /*
    las postulaciones de un perfil las revisa el colectivo del proyecto y nadie mas: son los
    datos de quienes se ofrecieron a trabajar con el
    */
    obtenerTodos(idColectivo, idProyecto, idPerfil, page, limit){
        const filtro = {}
        if(idProyecto){
            filtro.id_proyecto = idProyecto
        }
        if(idPerfil){
            filtro.id_perfil = idPerfil
        }

        /*
        ademas de la pagina va el cupo del perfil (limite y ocupados, contados igual que al
        aceptar), para que el colectivo vea si ya no puede aceptar a nadie antes de intentarlo.
        limite null es sin tope
        */
        return this.proyectoService.validarDuenio(idProyecto, idColectivo)
            .then(() => Promise.all([
                this.postulacionRepository.obtenerTodosPaginado(filtro, page, limit),
                this.perfilService.obtenerPorId(idPerfil),
                this.postulacionRepository.contarAceptadas(idProyecto, idPerfil),
            ]))
            .then(([{ documentos, ...paginacion }, perfil, ocupados])=>({
                data: documentos.map(postulacion => this.toDTO(postulacion)),
                ...paginacion,
                cupo: { limite: perfil.cantidadColaboradoras ?? null, ocupados },
            }))
    }

    validarCupoDisponible(idProyecto, idPerfil){
        return Promise.all([
            this.perfilService.obtenerPorId(idPerfil),
            this.postulacionRepository.contarAceptadas(idProyecto, idPerfil)
        ])
            .then(([perfil, aceptadas]) => {
                /*
                el limite es opcional: sin cantidadColaboradoras el perfil no tiene tope.
                el chequeo es explicito a proposito, porque la comparacion de abajo contra
                undefined da false y "funcionaria" de casualidad
                */
                const sinLimite = perfil.cantidadColaboradoras === undefined || perfil.cantidadColaboradoras === null
                if(sinLimite){
                    return
                }
                if(aceptadas >= perfil.cantidadColaboradoras){
                    throw new ConflictError(
                        `El perfil ${idPerfil} ya tiene ocupados sus ${perfil.cantidadColaboradoras} cupos`
                    )
                }
            })
    }

    //aceptar o rechazar es decision del colectivo dueño del proyecto
    cambiarEstado(idColectivo, idProyecto, idPerfil, idPostulacion, nuevoEstado){
        return this.proyectoService.validarDuenio(idProyecto, idColectivo)
            .then(() => this.obtenerPorId(idPostulacion))
            .then(postulacion => {
                this.validarQueSeaDelPerfil(postulacion, idProyecto, idPerfil)

                if(postulacion.estado !== 'pendiente'){
                    throw new ConflictError(
                        `La postulación ${idPostulacion} ya está ${postulacion.estado}`
                    )
                }

                if(nuevoEstado.estado === 'rechazada'){
                    return this.postulacionRepository
                        .actualizarEstado(idPostulacion, 'rechazada')
                        .then(postulacion => this.toDTO(postulacion))
                }

                return this.validarCupoDisponible(postulacion.id_proyecto, postulacion.id_perfil)
                    .then(() => this.colaboracionService.crear({
                        proyectoId: postulacion.id_proyecto,
                        perfilId: postulacion.id_perfil,
                        cuentaGit: postulacion.cuentaGit,
                        anonima: postulacion.anonima
                    }))
                    .then(colaboracionCreada =>
                        this.postulacionRepository
                            .actualizarEstado(idPostulacion, 'aceptada')
                            .then(() => colaboracionCreada)
                    )
            })
    }

    /*
    el cupo de un perfil se calcula contando postulaciones aceptadas, asi que cuando alguien
    se desanota hay que sacar la suya de ese conteo: pasa a cancelada y el lugar queda libre.
    cantidadColaboradoras no se toca, porque es el limite que fijo el colectivo.
    la postulacion guarda la cuentaGit y la colaboracion el _id, de ahi la traduccion.
    si la colaboracion no nacio de una postulacion, no hay nada que cancelar
    */
    cancelarAceptada(colaboracion){
        return this.colaboradoraService.buscarPorId(colaboracion.id_colaboradora)
            .then(colaboradora => this.postulacionRepository.obtenerTodos({
                id_proyecto: colaboracion.id_proyecto,
                id_perfil: colaboracion.id_perfil,
                cuentaGit: colaboradora.cuentaGit,
                estado: 'aceptada',
            }))
            .then(postulaciones => Promise.all(
                postulaciones.map(postulacion =>
                    this.postulacionRepository.actualizarEstado(postulacion._id, 'cancelada'))
            ))
    }

    /*
    el PATCH viaja anidado en /proyectos/:id_proyecto/perfiles/:id_perfil/postulaciones/:id,
    asi que la postulacion tiene que ser de ese proyecto y de ese perfil. sin esto se podia
    aceptar la postulacion de un proyecto entrando por la URL de otro
    */
    validarQueSeaDelPerfil(postulacion, idProyecto, idPerfil){
        if(!mismoId(postulacion.id_proyecto, idProyecto) || !mismoId(postulacion.id_perfil, idPerfil)){
            throw new NotFoundError(
                `No existe la postulación ${postulacion._id} para el perfil ${idPerfil} del proyecto ${idProyecto}`
            )
        }
    }

    /*
    las cuentas git de las colaboradoras que el colectivo acepto en alguno de sus proyectos:
    son las unicas de las que puede ver los datos de contacto. la postulacion ya guarda la
    cuentaGit, asi que no hace falta pasar por colaboradora
    */
    cuentasGitAceptadasDe(idColectivo){
        return this.proyectoService.obtenerPorColectivo(idColectivo)
            .then(proyectos => this.postulacionRepository.obtenerTodos({
                id_proyecto: { $in: proyectos.map(proyecto => proyecto._id) },
                estado: 'aceptada',
            }))
            .then(postulaciones => postulaciones.map(postulacion => postulacion.cuentaGit))
    }

    obtenerPorId(idpostulacion){
        return this.postulacionRepository.obtenerPorId(idpostulacion)
            .then(postulacion => {
                if(!postulacion || postulacion.eliminado){
                    throw new NotFoundError(`No existe la postulacion con id ${idpostulacion}`)
                }
                return postulacion
            })
    }

    toDTO(postulacion){
        const dto = {
            _id: postulacion._id,
            id_perfil: postulacion.id_perfil,
            habilidades: postulacion.habilidades,
            estado: postulacion.estado,
            id_proyecto: postulacion.id_proyecto,
            anonima: postulacion.anonima
        }

        //los datos personales recien se liberan cuando la postulacion fue aceptada
        if(postulacion.estado === 'aceptada'){
            dto.cuentaGit = postulacion.cuentaGit
        }

        return dto
    }
}
