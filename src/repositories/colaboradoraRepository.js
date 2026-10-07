
export class ColaboradoraRepository {
    constructor() {
        this.colaboradoras = []
    }

    guardar(colaboradora) {
        this.colaboradoras.push(colaboradora)
        return Promise.resolve(colaboradora);
    }

    obtenerTodos(){
        return Promise.resolve(this.colaboradoras);
    }

    obtenerPorCuentaGit(cuentaGitColaboradora){
        return Promise.resolve(this.colaboradoras.find(c => c.cuentaGit === cuentaGitColaboradora));
    }

}

export const colaboradoraRepositoryCompartido = new ColaboradoraRepository()