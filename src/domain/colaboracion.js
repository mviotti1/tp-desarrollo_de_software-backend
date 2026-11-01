export class Colaboracion {
    id_proyecto;
    id_colaboradora;
    anonima;

    constructor(id_proyecto, id_colaboradora, anonima = false){
        this.id_proyecto=id_proyecto;
        this.id_colaboradora=id_colaboradora;
        this.anonima=anonima;
    }
}
