import { ColaboracionModel } from "../schemas/colaboracionSchema.js"

/*
los listados vienen con los nombres que muestra la pantalla: titulo y estado del proyecto,
nombre del perfil y nombre de fantasia de la colaboradora. el select trae solo esos campos,
asi no viaja ningun dato de contacto. si el nombre se muestra o no (anonimato) lo decide el
service al armar el DTO
*/
const NOMBRES = [
    { path: 'id_proyecto', select: 'titulo finalizado' },
    { path: 'id_perfil', select: 'descripcion' },
    { path: 'id_colaboradora', select: 'nombreFantasia' },
]

export class ColaboracionRepository {
    constructor() {
        this.model = ColaboracionModel
    }

    guardar(colaboracion) {
        return this.model.create({
            id_proyecto: colaboracion.id_proyecto,
            id_perfil: colaboracion.id_perfil,
            id_colaboradora: colaboracion.id_colaboradora,
            anonima: colaboracion.anonima,
        })
    }

    obtenerPorProyecto(idProyecto){
        return this.model.find({id_proyecto: idProyecto, eliminado: false}).populate(NOMBRES);
    }

    //las de todos los proyectos de un colectivo, de una sola consulta
    obtenerPorProyectos(idsProyecto){
        return this.model.find({id_proyecto: {$in: idsProyecto}, eliminado: false}).populate(NOMBRES);
    }

    obtenerPorColaboradora(idColaboradora){
        return this.model.find({id_colaboradora: idColaboradora, eliminado: false}).populate(NOMBRES);
    }

    obtenerPorId(id){
        return this.model.findById(id);
    }

    obtener(idProyecto, idColaboradora){
        return this.model.findOne({id_proyecto: idProyecto, id_colaboradora: idColaboradora, eliminado: false});
    }

    eliminar(id){
        return this.model.findByIdAndUpdate(id, {eliminado: true}, {new: true});
    }
}
