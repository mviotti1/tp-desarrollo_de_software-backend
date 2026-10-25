export class Colaboracion {
    id_proyecto;
    id_colaboradora;

    constructor(id_proyecto, id_colaboradora){
        this.id_proyecto=id_proyecto;
        this.id_colaboradora=id_colaboradora;
    }

    //los dos comparan contra el _id guardado, sin necesidad de populate
    esDe(idColaboradora){
        return this.id_colaboradora.equals(idColaboradora);
    }

    perteneceA(idProyecto){
        return this.id_proyecto.equals(idProyecto);
    }
}
