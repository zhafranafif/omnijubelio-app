import Fastify from "fastify";
import databasePlugin from "./plugin/database.js";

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


const start = async () => {
    try {
        await fastify.listen({ port: 3000 })
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
}  
start();
