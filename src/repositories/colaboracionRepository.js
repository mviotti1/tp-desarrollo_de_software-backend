export class ColaboracionRepository {
    constructor() {
        this.colaboraciones = []
    }

    guardar(colaboracion) {
        this.colaboraciones.push(colaboracion)
        return Promise.resolve(colaboracion);
    }

    obtenerTodos(){
        return Promise.resolve(this.colaboraciones);
    }

    obtenerPorProyecto(proyectoId){
        return Promise.resolve(this.colaboraciones.filter(c => c.perteneceA(proyectoId)));
    }

    obtenerPorColaboradora(cuentaGitColaboradora){
        return Promise.resolve(this.colaboraciones.filter(c => c.esDe(cuentaGitColaboradora)));
    }

    obtener(proyectoId, cuentaGitColaboradora){
        return Promise.resolve(
            this.colaboraciones.find(c => c.perteneceA(proyectoId) && c.esDe(cuentaGitColaboradora))
        );
    }
}

export const colaboracionRepositoryCompartido = new ColaboracionRepository()
