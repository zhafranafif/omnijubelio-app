import { FastifyInstance } from "fastify";
import { login, register } from "./auth.controller.js";
import { LoginBody, LoginBodySchema, LoginResponse, MessageResponseSchema, RegisterBody, RegisterBodySchema, RegisterResponse } from "./auth.schema.js";




export default async function authenticationRoute(fastify: FastifyInstance){
    fastify.post<{Body: LoginBody}>("/login", {
        schema: {
            body: LoginBodySchema,
            response: { 200: LoginResponse, 401: MessageResponseSchema }
        },
    }, login)

    fastify.post<{Body: RegisterBody}>("/register", {
        schema: {
            body: RegisterBodySchema,
            response: { 201: RegisterResponse }
        }
    }, register)
}