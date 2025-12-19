import postgres from "postgres";

import {
    and,
    asc,
    count,
    desc,
    eq,
    gt,
    gte,
    inArray,
    lt,
    type SQL,
} from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { chat, message, DBMessage } from './schema'

type VisibilityType = "private" | "public";

const client = postgres(process.env.POSTGRES_URL!);
const db = drizzle(client);

// 通过 chatid 将 chat 的信息拿出来
export async function getChatById({ id }: { id: string }) {
    try {
        const [selectedChat] = await db.select().from(chat).where(eq(chat.id, id));
        if (!selectedChat) {
            return null;
        }

        return selectedChat;
    } catch (_error) {
        console.error('_error', _error)
        throw Error('bad_request:getChatById')

        // throw new ChatSDKError("bad_request:database", "Failed to get chat by id");
    }
}


export async function saveChat({
    id,
    userId,
    title,
    visibility = 'public',
}: {
    id: string;
    userId: string;
    title: string;
    visibility?: VisibilityType;
}) {
    try {
        return await db.insert(chat).values({
            id,
            createdAt: new Date(),
            userId,
            title,
            visibility,
        });
    } catch (_error) {
        console.error('_error', _error)
        throw Error('bad_request:saveChat',)

    }
}


export async function saveMessages({ messages }: { messages: DBMessage[] }) {
    try {
        return await db.insert(message).values(messages);
    } catch (_error) {
        console.error('_error', _error)
        throw Error('bad_request:saveMessages')


        // throw new ChatSDKError("bad_request:database", "Failed to save messages");
    }
}

export async function getMessagesByChatId({ id }: { id: string }) {
    try {
        return await db
            .select()
            .from(message)
            .where(eq(message.chatId, id))
            .orderBy(asc(message.createdAt));
    } catch (_error) {
        console.error('_error', _error)
        throw Error('bad_request:getMessagesByChatId')
    }
}