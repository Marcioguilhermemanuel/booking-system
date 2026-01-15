import { drizzle } from 'drizzle-orm/postgres-js';
import postegres from 'postgres';
import * as schema from './schema';


if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL não está definida no arquivo .env")
}

const client = postegres(process.env.DATABASE_URL {
    max: 10,
    idle_timeout: 10,

})


export const db = drizzle(client, { schema});

export async function closeConnectionn(){
    await client.end();
}