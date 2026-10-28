import { Colaboradora } from "../domain/colaboradora.js"
import { ColaboradoraRepository } from "../repositories/colaboradoraRepository.js";
import { HabilidadService } from "../services/habilidadService.js"
import { NotFoundError } from "../errors/AppError.js"

export class ColaboradoraService {
    constructor({
        colaboradoraRepository = new ColaboradoraRepository(),
        habilidadService = new HabilidadService()
    } = {}) {
        this.colaboradoraRepository = colaboradoraRepository;
        this.habilidadService = habilidadService;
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
                    datosColaboradora.presentacion
                )
                return this.colaboradoraRepository.guardar(colaboradora)
            })
    }

    obtenerTodos(){
        return this.colaboradoraRepository.obtenerTodos()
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
}
