export class PerfilRepository {
    constructor() {
        this.perfiles = []
    }

    guardar(perfil) {
        this.perfiles.push(perfil)
        return Promise.resolve(perfil);
    }
    generarId(){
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

export const proyectoRepositoryCompartido = new PerfilRepository()