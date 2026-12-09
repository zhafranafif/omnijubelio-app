import { FastifyPluginAsync, FastifyRequest } from "fastify";
import fp from "fastify-plugin";
import fastifyJwt from "@fastify/jwt";
import { httpError } from "../utils/http-error.js";


declare module "fastify" {
    interface FastifyInstance {
      authenticate: (
        request: FastifyRequest,
        reply: FastifyReply,
        ) => Promise<void>;
    }
}

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: { sub: string; name: string; email: string };
    user: { sub: string; name: string; email: string }
  }
}

export interface AuthPluginOptions {
  secret: string;
  expiresIn?: string;
}


const authPlugin: FastifyPluginAsync<AuthPluginOptions> = async (fastify, options) => {
  await fastify.register(fastifyJwt, {
    secret: options.secret,
    sign: { expiresIn: options.expiresIn ?? "1h"}
  })

  fastify.decorate("authenticate", async (request: FastifyRequest) => {
    try {
      await request.jwtVerify();
    } catch {
      throw httpError(401, "Unauthorized")
    }
  })
}

export default fp(authPlugin, {
  name: "auth-plugin"
})