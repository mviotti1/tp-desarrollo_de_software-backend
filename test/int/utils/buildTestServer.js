import express from "express"
import { Server } from "../../../src/server.js"

/*
un app de express nuevo por archivo de test, sin puerto ni host: nunca se llama a launch(),
supertest pega directo sobre server.app
*/
export function buildTestServer() {
    return new Server(express())
}
