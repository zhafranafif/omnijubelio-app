import Fastify from "fastify";
import databasePlugin from "./plugin/database.js";
import authPlugin from "./plugin/auth.js"
import productRoute from "./modules/product/product.route.js";
import "dotenv/config";
import adjustmentRoute from "./modules/adjustment/adjustment.route.js";
import authenticationRoute from "./modules/auth/auth.route.js";

const fastify = Fastify({
    logger: true,
})

if (!process.env.DATABASE_URL) {
    fastify.log.error("DATABASE_URL environment variable is not set.");
    process.exit(1);
}

if (!process.env.JWT_SECRET) {
    fastify.log.error("JWT_SECRET environment variable is not set.");
    process.exit(1);
}

fastify.register(databasePlugin, {
    connectionString: process.env.DATABASE_URL,
});

fastify.register(authPlugin, {
    secret: process.env.JWT_SECRET
})

fastify.register(productRoute, {
    prefix: "/api/product",
});

fastify.register(adjustmentRoute, {
    prefix: "/api/adjustment",
});

fastify.register(authenticationRoute, {
    prefix: "/api/auth",
});


const start = async () => {
    try {
        await fastify.listen({ port: Number(process.env.APP_PORT) || 3005 })
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
}  
start();
