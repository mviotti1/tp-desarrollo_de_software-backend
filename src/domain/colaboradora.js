export class Colaboradora {
    nombreFantasia;
    cuentaGit;
    nombre;
    apellido;
    habilidades=[];
    pronombres=[];
    presentacion;

    constructor(nombreFantasia,cuentaGit, nombre, apellido, habilidades, pronombres,presentacion){
        this.nombreFantasia=nombreFantasia;
        this.cuentaGit=cuentaGit;
        this.nombre=nombre;
        this.apellido=apellido;
        this.habilidades=habilidades;
        this.pronombres=pronombres;
        this.presentacion= presentacion;
    }

    tieneLaHabilidad(codigoHabilidad){
        return this.habilidades.includes(codigoHabilidad);
    }

    tieneAlgunaHabilidad(codigosHabilidad){
        return codigosHabilidad.some(codigo => this.tieneLaHabilidad(codigo));
    }
}