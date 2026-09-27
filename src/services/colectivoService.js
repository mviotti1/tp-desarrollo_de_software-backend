//import { Colectivo } from "../domain/colectivo.js"
import { ColectivoRepository } from "../repositories/colectivoRepository.js";

export class ColectivoService {
    constructor({
        colectivoRepository = new ColectivoRepository()
    } = {}) {
        this.colectivoRepository = colectivoRepository;
    }
}