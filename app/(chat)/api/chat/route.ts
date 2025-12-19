import {
    UIMessage,
    smoothStream,
    streamText,
    createUIMessageStream,
    stepCountIs,
    JsonToSseTransformStream,
    convertToModelMessages
} from 'ai';
import {
    generateUUID,
    // getMostRecentUserMessage,
    // getTrailingMessageId,
} from '@/lib/utils';
import { systemPrompt } from '@/lib/ai/prompts';
import { myProvider } from '@/lib/ai/providers';
import { isProductionEnvironment } from '@/lib/constants'
import type { ChatMessage } from "@/lib/types";
import { type PostRequestBody, postRequestBodySchema } from './schema'
import { DBMessage } from '@/lib/db/schema'
import { getChatById, getMessagesByChatId, saveChat, saveMessages } from '@/lib/db/queries'
import { convertToUIMessages } from '@/lib/utils'

export async function POST(request: Request) {
    let requestBody: PostRequestBody;
    try {
        // const json = await request.json();
        // requestBody = postRequestBodySchema.parse(json);
        // console.info('postRequestBodySchema', typeof postRequestBodySchema, postRequestBodySchema)
    } catch (_) {
        console.info('error', _)
        return Error('request 错误')
    }

    try {
        const json = await request.json();
        const {
            id,
            message,
            selectedChatModel,
        }: {
            id: string;
            message: ChatMessage;
            selectedChatModel: string;
        } = json;

        console.info('message', message)

        let messagesFromDb: DBMessage[] = [];

        const chat = await getChatById({ id });
        if (chat) {
            // Only fetch messages if chat already exists
            messagesFromDb = await getMessagesByChatId({ id });
            console.info('messagesFromDb', messagesFromDb)
        } else {
            // Save chat immediately with placeholder title
            await saveChat({
                id,
                userId: '2ae0fece-98af-4217-985e-f498a61ca11a',
                title: "New chat",
            });

            // Start title generation in parallel (don't await)
            // titlePromise = generateTitleFromUserMessage({ message });
        }
        // TODO： 这里是讲所有数据组装成一个 messages，一起发给 ui
        // TODO：同样也可以讲这些历史对话信息，作为 prompt 的数据，穿如果 message 中，每次调用 ai 就只用一个 message
        const uiMessages = [...convertToUIMessages(messagesFromDb), message];


        await saveMessages({
            messages: [
                {
                    chatId: id,
                    id: message.id,
                    role: "user",
                    parts: message.parts,
                    attachments: [],
                    createdAt: new Date(),
                },
            ],
        });


        const stream = createUIMessageStream({
            execute: ({ writer: dataStream }) => {

                const result = streamText({
                    model: myProvider.languageModel(selectedChatModel),
                    system: systemPrompt({ selectedChatModel }),
                    // https://ai-sdk.dev/docs/reference/ai-sdk-ui/convert-to-model-messages#converttomodelmessages
                    // https://ai-sdk.dev/docs/reference/ai-sdk-ui/convert-to-model-messages#parameters
                    // 将 part 写入到 message.content 中
                    messages: convertToModelMessages(uiMessages),
                    stopWhen: stepCountIs(5),

                    //   experimental_activeTools: isReasoningModel
                    //     ? []
                    //     : [
                    //         "getWeather",
                    //         "createDocument",
                    //         "updateDocument",
                    //         "requestSuggestions",
                    //       ],
                    //   experimental_transform: isReasoningModel
                    //     ? undefined
                    //     : smoothStream({ chunking: "word" }),
                    // providerOptions: isReasoningModel
                    //     ? {
                    //         anthropic: {
                    //             thinking: { type: "enabled", budgetTokens: 10_000 },
                    //         },
                    //     }
                    //     : undefined,
                    // tools: {
                    //     getWeather,
                    //     createDocument: createDocument({ session, dataStream }),
                    //     updateDocument: updateDocument({ session, dataStream }),
                    //     requestSuggestions: requestSuggestions({
                    //         session,
                    //         dataStream,
                    //     }),
                    // },
                    experimental_telemetry: {
                        isEnabled: isProductionEnvironment,
                        functionId: "stream-text",
                    },
                });

                result.consumeStream();

                dataStream.merge(
                    result.toUIMessageStream({
                        sendReasoning: true,
                    })
                );
            },
            generateId: generateUUID,
            onFinish: async ({ messages }) => {
                console.info('onfinished 之后的 messages', messages)
                // 这是 assistant 的 messages, 缓存 message，用作下一次会话的 message 补充
                await saveMessages({
                    messages: messages.map((currentMessage) => ({
                        id: currentMessage.id,
                        role: currentMessage.role,
                        parts: currentMessage.parts,
                        createdAt: new Date(),
                        attachments: [],
                        chatId: id,
                    })),
                });
            },
            onError: (e) => {
                console.info('e', e)
                return "Oops, an error occurred!";
            },
        });
        // https://github.com/vercel/ai-chatbot/issues/1240 没有介绍为什么要这样返回，先写
        return new Response(stream.pipeThrough(new JsonToSseTransformStream()));
    } catch (error) {
        return new Response('An error occurred while processing your request!' + error, {
            status: 404,
        });
    }
} 