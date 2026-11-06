import { Colaboracion } from "../domain/colaboracion.js"
import { ColaboracionRepository } from "../repositories/colaboracionRepository.js";
import { ProyectoService } from "../services/proyectoService.js";
import { ColaboradoraService } from "../services/colaboradoraService.js";
import { ConflictError, UnprocessableEntityError } from "../errors/AppError.js"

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
                this.validarColaboracion(proyecto, colaboradora)
                    .then(() => {
                        const colaboracion = new Colaboracion(proyecto._id, colaboradora._id, datosColaboracion.anonima)
                        return this.colaboracionRepository.guardar(colaboracion)
                            .then(colaboracion => this.toDTO(colaboracion))
                    })
            )
    }

    cumpleAlgunPerfil(colaboradora, perfiles) {
        return perfiles.some(perfil => colaboradora.tieneTodasLasHabilidades(perfil.habilidadesRequeridas));
    }

    validarColaboracion(proyecto, colaboradora) {
        if (proyecto.finalizado){
            return Promise.reject(new ConflictError(`El proyecto ${proyecto._id} está finalizado`))
        }
        return this.proyectoService.obtenerPerfiles(proyecto._id)
            .then(perfiles => {
                if(!this.cumpleAlgunPerfil(colaboradora, perfiles)){
                    throw new UnprocessableEntityError(
                        `La colaboradora ${colaboradora.cuentaGit} no cumple ningún perfil del proyecto`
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
            id_colaboradora: colaboracion.anonima ? null : colaboracion.id_colaboradora,
            anonima: colaboracion.anonima,
        }
    }
}
