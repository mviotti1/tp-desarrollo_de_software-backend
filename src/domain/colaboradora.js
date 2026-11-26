export class Colaboradora {
    nombreFantasia;
    cuentaGit;
    nombre;
    apellido;
    habilidades=[];
    pronombres=[];
    presentacion;
    aceptaNotificaciones;
    notificaciones=[];//solo las referencias a sus avisos

    constructor(nombreFantasia,cuentaGit, nombre, apellido, habilidades, pronombres,presentacion, aceptaNotificaciones){
        this.nombreFantasia=nombreFantasia;
        this.cuentaGit=cuentaGit;
        this.nombre=nombre;
        this.apellido=apellido;
        this.habilidades=habilidades;
        this.pronombres=pronombres;
        this.presentacion= presentacion;
        this.aceptaNotificaciones=aceptaNotificaciones;
    }

    //habilidades guarda ObjectId, asi que includes() no sirve: compara por identidad de objeto
    tieneLaHabilidad(idHabilidad){
        return this.habilidades.some(habilidad => habilidad.equals(idHabilidad));
    }

    tieneTodasLasHabilidades(idsHabilidad){
        return idsHabilidad.every(id => this.tieneLaHabilidad(id))
    }
}