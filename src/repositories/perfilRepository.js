import { PerfilModel } from "../schemas/perfilSchema.js"

export class PerfilRepository {
    constructor() {
        this.perfiles = []//lo siguen usando los metodos que faltan migrar
    }

    guardar(perfil) {
        return PerfilModel.create({
            descripcion: perfil.descripcion,
            habilidadesRequeridas: perfil.habilidadesRequeridas,
            habilidadesOpcionales: perfil.habilidadesOpcionales,
            tipoCompromiso: perfil.tipoCompromiso,
            modalidadColaboracion: perfil.modalidadColaboracion,
            idProyecto: perfil.idProyecto
        })//devuelve una promesa con el documento ya guardado, con su _id
    }
    generarId(){//con mongo el _id lo genera la base, este metodo se va a poder borrar
        return this.perfiles.length + 1
    }

    obtenerTodos(){
        return Promise.resolve(this.perfiles);//para mongo poner que devuelva los eliminado = false
    }
    
    obtenerPorId(id){
        return Promise.resolve(this.perfiles.find(p=>p.id == id));
    }
    actualizarPerfil(id, nuevoPerfil){
        return Promise.resolve(this.perfiles[id-1] = nuevoPerfil);
    }
    eliminar(id){
        return this.obtenerPorId(id)
            .then((perfil)=>{
                perfil.eliminado = true
                return perfil
            })
    }
}

export const perfilRepositoryCompartido = new PerfilRepository()