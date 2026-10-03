import { Colaboradora } from "../domain/colaboradora.js"
import { ColaboradoraRepository } from "../repositories/colaboradoraRepository.js";
import { HabilidadService } from "../services/habilidadService.js"

export class ColaboradoraService {
    constructor({
        colaboradoraRepository = new ColaboradoraRepository(),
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
        return this.habilidadService.validarExistenciaHabilidades(datosColaboradora.habilidades)
    }

    obtenerTodos(){
        return this.colaboradoraRepository.obtenerTodos()
    }
}