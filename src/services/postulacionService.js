import { Postulacion } from "../domain/postulacion.js"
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

    crear(idProyecto, idPerfil, datosPostulacion) {
        return this.validarPostulacion(idProyecto, idPerfil)
            .then(() => this.habilidadService.resolverCodigos(datosPostulacion.habilidades))
            .then(habilidades => {
                const postulacion = new Postulacion(
                    idPerfil,
                    habilidades,
                    datosPostulacion.cuentaGit,
                    idProyecto
                )
                return this.postulacionRepository.guardar(postulacion)
                    .then(postulacion => this.toDTO(postulacion))
            })
    }

    validarPostulacion(idProyecto, idPerfil) {
        return Promise.all([
            this.proyectoService.obtenerPorId(idProyecto),
            this.perfilService.obtenerPorId(idPerfil)
        ])
            .then(([proyecto, perfil]) => {
                if(proyecto.finalizado){
                    throw new ConflictError(`El proyecto ${proyecto._id} está finalizado. No acepta postulaciones`)
                }
                if(!(proyecto.perfilesRequeridos || []).some(id => mismoId(id, idPerfil))){
                    throw new NotFoundError(`El perfil ${idPerfil} no está asociado al proyecto ${idProyecto}`)
                }
                if(perfil.estadoPostulaciones === 'cerradas'){
                    throw new ConflictError(`Las postulaciones del perfil ${idPerfil} están cerradas`)
                }
                if(perfil.fechaFinPostulaciones){
                    const fechaFin = new Date(perfil.fechaFinPostulaciones)
                    fechaFin.setHours(23, 59, 59, 999)//la fecha final incluye todo ese dia
                    if(new Date() > fechaFin){
                        throw new ConflictError(`Las postulaciones del perfil ${idPerfil} cerraron el ${new Date(perfil.fechaFinPostulaciones).toISOString()}`)
                    }
                }
            })
    }

    obtenerTodos(idProyecto, idPerfil){
        const filtro = {}
        if(idProyecto){
            filtro.id_proyecto = idProyecto
        }
        if(idPerfil){
            filtro.id_perfil = idPerfil
        }

        return this.postulacionRepository.obtenerTodos(filtro)
            .then((postulaciones)=>{
                return postulaciones.map(p => this.toDTO(p))
            })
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

    cambiarEstado(idPostulacion, nuevoEstado){
        return this.obtenerPorId(idPostulacion)
            .then(postulacion => {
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
                        anonima: false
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
        return this.colaboradoraService.obtenerPorId(colaboracion.id_colaboradora)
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
            id_proyecto: postulacion.id_proyecto
        }

        //los datos personales recien se liberan cuando la postulacion fue aceptada
        if(postulacion.estado === 'aceptada'){
            dto.cuentaGit = postulacion.cuentaGit
        }

        return dto
    }
}
