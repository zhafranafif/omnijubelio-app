import { IDatabase } from "pg-promise";
import bcrypt from "bcryptjs";
import { httpError } from "../../utils/http-error.js";

interface PublicUser { id: number; email: string; name: string }

const salt = 12



export const login = async (db: IDatabase<unknown>, password: string, email: string) => {
    const user = await db.oneOrNone<PublicUser & {password_hash: string}>(
        `SELECT id, name, password_hash, email FROM users WHERE email = $1
        `, [email]
    )

    if (!user) throw httpError(401, "Invalid username or password")
    const ok = await bcrypt.compare(password, user.password_hash)
    if (!ok) throw httpError(401, "Invalid username or password")

    return { sub: String(user.id), name: user.name, email: user.email}
    
}

export const register = async (db: IDatabase<unknown>, password: string, email: string, name: string) => {
    const passwordHash = await bcrypt.hash(password, salt);

    return db.one<PublicUser>(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, email, name
        `,
        [name, email, passwordHash]
    )
}