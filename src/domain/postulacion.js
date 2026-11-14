export class Postulacion {
    id_perfil;
    habilidades;
    cuentaGit;
    anonima;//si se acepta, la colaboracion no dice quien la hizo. se decide al postularse
    estado = "pendiente";
    id_proyecto;// desnormalizacion 

    constructor(id_perfil, habilidades, cuentaGit, id_proyecto, anonima = false, estado = "pendiente"){
        this.id_perfil=id_perfil;
        this.habilidades=habilidades;
        this.cuentaGit=cuentaGit;
        this.id_proyecto=id_proyecto;
        this.anonima=anonima;
        this.estado=estado;
    }
}
