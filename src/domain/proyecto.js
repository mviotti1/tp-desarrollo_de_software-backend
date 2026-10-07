export class Proyecto {
    titulo;
    descripcion;
    tipoCompromiso;
    habilidades;
    modalidadColaboracion;
    id;
    colectivo;
    finalizado;

    constructor(titulo, descripcion, tipoCompromiso, habilidades, modalidadColaboracion, id, colectivo, finalizado){
        this.titulo=titulo;
        this.descripcion=descripcion;
        this.tipoCompromiso=tipoCompromiso;
        this.habilidades=habilidades;
        this.modalidadColaboracion=modalidadColaboracion;
        this.id=id;
        this.colectivo=colectivo;
        this.finalizado = finalizado;
    }
}