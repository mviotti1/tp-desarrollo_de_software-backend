import { Colaboradora } from "../domain/colaboradora.js"
import { colaboradoraRepositoryCompartido } from "../repositories/colaboradoraRepository.js";
import { HabilidadService } from "../services/habilidadService.js"
import { NotFoundError } from "../errors/AppError.js"

export class ColaboradoraService {
    constructor({
        colaboradoraRepository = colaboradoraRepositoryCompartido, //Usamos este por ahora para garantizar tener una unica instancia de el repository, cuando implementemos mongoose cambiamos
        habilidadService = new HabilidadService()
    } = {}) {
        this.colaboradoraRepository = colaboradoraRepository;
        this.habilidadService = habilidadService;
    }

    crear(datosColaboradora) {
        return this.validarColaboradora(datosColaboradora)
            .then(() => {
                const colaboradora = new Colaboradora(
                    datosColaboradora.nombreFantasia,
                    datosColaboradora.cuentaGit,
                    datosColaboradora.nombre,
                    datosColaboradora.apellido,
                    datosColaboradora.habilidades,
                    datosColaboradora.pronombres,
                    datosColaboradora.presentacion
                )
                return this.colaboradoraRepository.guardar(colaboradora)
            })
    }

    validarColaboradora(datosColaboradora) {
        return this.habilidadService.validarExistencia(datosColaboradora.habilidades)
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
}