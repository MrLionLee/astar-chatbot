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


        const stream = createUIMessageStream({
            execute: ({ writer: dataStream }) => {

                const result = streamText({
                    model: myProvider.languageModel(selectedChatModel),
                    system: systemPrompt({ selectedChatModel }),
                    messages: convertToModelMessages([message]),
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
                // 缓存 message，用作下一次会话的 message 补充
                // await saveMessages({
                //     messages: messages.map((currentMessage) => ({
                //         id: currentMessage.id,
                //         role: currentMessage.role,
                //         parts: currentMessage.parts,
                //         createdAt: new Date(),
                //         attachments: [],
                //         chatId: id,
                //     })),
                // });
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