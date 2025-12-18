"use client"

import { MultimodelInput } from '@/components/chat/multimodal-input'
import { useChat } from '@ai-sdk/react'
import { generateUUID } from '@/lib/utils';
import { UIMessage, DefaultChatTransport } from 'ai'
import { useState } from 'react';
import { Messages } from '../messages';
import { ChatMessage } from '@/lib/types';


export function Chat({ id,
  initialMessages,
  selectedChatModel,
  isReadonly }: {
    id: string
    initialMessages: ChatMessage[]
    selectedChatModel: string
    isReadonly: boolean
  }) {

  const [input, setInput] = useState<string>("");

  const {
    messages,
    setMessages,
    status,
    stop,
    sendMessage
    // reload,
  } = useChat<ChatMessage>({
    id,
    messages: initialMessages,
    transport: new DefaultChatTransport({
      api: '/api/chat', // 默认的 api 路径，可自定义， 当执行
      prepareSendMessagesRequest(request) {
        console.info('request', request)
        return {
          body: {
            id: request.id,
            message: request.messages.at(-1),
            selectedChatModel: selectedChatModel,
            ...request.body,
          },
        };
      },
    }),
    generateId: generateUUID,
    onFinish: () => {
      console.info('onFinish')
      // mutate(unstable_serialize(getChatHistoryPaginationKey)); // 正在
    },
    onError: (e) => {
      console.error('error', e)
      // toast.error('An error occurred, please try again!');
    },
  });


  return (
    <div className="flex flex-col min-w-0 h-dvh bg-background">
      <Messages
        chatId={id}
        status={status}
        // votes={votes}
        messages={messages}
        setMessages={setMessages}
        // reload={reload}
        isReadonly={isReadonly}
      // isArtifactVisible={isArtifactVisible}
      />

      <form className="flex mx-auto px-4 bg-background pb-4 md:pb-6 gap-2 w-full md:max-w-3xl">
        <MultimodelInput
          chatId={id}
          input={input}
          setInput={setInput}
          sendMessage={sendMessage}
          status={status}
          stop={stop}
        />
      </form>

    </div>
  );
}