import { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";
import pgPromise, { IMain } from "pg-promise";

export interface DatabasePluginOptions {
    connectionString?: string;
}

declare module "fastify" {
    interface FastifyInstance {
        db: pgPromise.IDatabase<unknown>;
        pgp: IMain;
    }
}

const pgp: IMain = pgPromise();

const databasePlugin: FastifyPluginAsync<DatabasePluginOptions> = async (fastify) => {
    if(fastify.hasDecorator("db")) {
        throw new Error("Database plugin has already been registered.");
    }

    const db = pgp({
        connectionString: process.env.DATABASE_URL,
    });

    await db.connect().then((obj) => {
        obj.done();
    }).catch((error) => {
        fastify.log.error("Database connection error:", error);
        throw new Error("Failed to connect to the database.");
    });
    
    fastify.decorate("db", db);
    fastify.decorate("pgp", pgp);

    fastify.addHook("onClose", async () => {
        pgp.end();
    })
}

export default fp(databasePlugin, {
    name: "database-plugin",
});