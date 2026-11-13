export class Postulacion {
    id_postulacion;
    id_perfil;
    habilidades;
    cuentaGit;
    estado = "pendiente";
    id_proyecto;// desnormalizacion 

    constructor(id_perfil, habilidades, cuentaGit, id_proyecto, estado = "pendiente"){
        this.id_perfil=id_perfil;
        this.habilidades=habilidades;
        this.cuentaGit=cuentaGit;
        this.id_proyecto=id_proyecto;
        this.estado=estado;
    }
}
