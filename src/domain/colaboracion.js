export class Colaboracion {
    proyecto;
    colaboradora;

    constructor(proyecto, colaboradora){
        this.proyecto=proyecto;
        this.colaboradora=colaboradora;
    }

    esDe(cuentaGitColaboradora){
        return this.colaboradora.cuentaGit === cuentaGitColaboradora;
    }

    perteneceA(proyectoId){
        return this.proyecto.id === proyectoId;
    }
}
