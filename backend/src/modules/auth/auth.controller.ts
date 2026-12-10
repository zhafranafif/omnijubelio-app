import fastify, { FastifyReply, FastifyRequest } from "fastify";
import { LoginBody, RegisterBody } from "./auth.schema.js";
import * as authenticationService from "./auth.service.js"



export async function login(
    request: FastifyRequest<{ Body: LoginBody }>, 
    reply: FastifyReply
){
    const { password, email } = request.body;

    const user = await authenticationService.login(request.server.db, password, email)

    const token = request.server.jwt.sign(user)

    reply.code(200).send({ message: "Successfully login", token})
}

export async function register(
    request: FastifyRequest<{ Body: RegisterBody }>,
    reply: FastifyReply
){
    const {name, email, password} = request.body

    const user = await authenticationService.register(request.server.db, password, email, name)

    reply.code(201).send(user)
}