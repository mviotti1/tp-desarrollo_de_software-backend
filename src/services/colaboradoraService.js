import { Colaboradora } from "../domain/colaboradora.js"
import { ColaboradoraRepository } from "../repositories/colaboradoraRepository.js";
import { PerfilService } from "../services/perfilService.js";
import { HabilidadService } from "../services/habilidadService.js"
import { NotFoundError } from "../errors/AppError.js"

export class ColaboradoraService {
    constructor({
        colaboradoraRepository = new ColaboradoraRepository(),
        habilidadService = new HabilidadService(),
        perfilService = new PerfilService()
    } = {}) {
        this.colaboradoraRepository = colaboradoraRepository;
        this.habilidadService = habilidadService;
        this.perfilService = perfilService;
    }

    crear(datosColaboradora) {
        //del front llegan codigos de habilidad, el schema guarda ObjectId
        return this.habilidadService.resolverCodigos(datosColaboradora.habilidades)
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
                    .then(colaboradora => this.toDTO(colaboradora))
            })
    }

    obtenerTodos(filtro_id_perfil){
        const colaboradoras = filtro_id_perfil
            ? this.perfilService.obtenerPorId(filtro_id_perfil)
                .then(perfil => {
                    const habilidadesRequeridas = perfil.habilidadesRequeridas
                    return this.colaboradoraRepository.obtenerPorHabilidades(habilidadesRequeridas)
                })
            : this.colaboradoraRepository.obtenerTodos()

        return colaboradoras.then(colaboradoras => colaboradoras.map(colaboradora => this.toDTO(colaboradora)))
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

    //el array de notificaciones es de la colaboradora, asi que la escritura pasa por aca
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
