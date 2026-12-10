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

export const createDatabasePlugin = (pgp: IMain) => {
    const databasePlugin: FastifyPluginAsync<DatabasePluginOptions> = async (fastify, options) => {
        if (fastify.hasDecorator("db")) {
            throw new Error("Database plugin has already been registered.");
        }

        const db = pgp({
            connectionString: options.connectionString ?? process.env.DATABASE_URL,
        });

        try {
            const connection = await db.connect();
            connection.done();
        } catch (err) {
            fastify.log.error({ err }, "Failed to connect to the database:");
            throw new Error("Failed to connect to the database. Please check your connection settings.");
        }

        fastify.decorate("db", db);
        fastify.decorate("pgp", pgp);

        fastify.addHook("onClose", async () => {
            pgp.end();
        });
    };

    return fp(databasePlugin, {
        name: "database-plugin",
    });
};

const pgp: IMain = pgPromise();

export default createDatabasePlugin(pgp);