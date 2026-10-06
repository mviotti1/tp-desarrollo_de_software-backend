export class Proyecto {
    titulo;
    descripcion;
    tipoCompromiso;
    habilidades;
    modalidadColaboracion;
    id;
    colectivo;

    constructor(titulo, descripcion, tipoCompromiso, habilidades, modalidadColaboracion, id, colectivo){
        this.titulo=titulo;
        this.descripcion=descripcion;
        this.tipoCompromiso=tipoCompromiso;
        this.habilidades=habilidades;
        this.modalidadColaboracion=modalidadColaboracion;
        this.id=id;
        this.colectivo=colectivo;
    }
}