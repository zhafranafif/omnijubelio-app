import Fastify from "fastify";
import databasePlugin from "./plugin/database.js";
import productRoute from "./modules/product/product.route.js";
import "dotenv/config";
import adjustmentRoute from "./modules/adjustment/adjustment.route.js";

const fastify = Fastify({
    logger: true,
})

if (!process.env.DATABASE_URL) {
    fastify.log.error("DATABASE_URL environment variable is not set.");
    process.exit(1);
}

fastify.register(databasePlugin, {
    connectionString: process.env.DATABASE_URL,
});

fastify.register(productRoute, {
    prefix: "/api/product",
});

fastify.register(adjustmentRoute, {
    prefix: "/api/adjustment",
});


const start = async () => {
    try {
        await fastify.listen({ port: 3000 })
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
}  
start();
