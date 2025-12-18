import type { InferUITool, UIMessage } from "ai";
import { z } from "zod";

export type DataPart = { type: "append-message"; message: string };

export const messageMetadataSchema = z.object({
    createdAt: z.string(),
});

export type MessageMetadata = z.infer<typeof messageMetadataSchema>;





export type CustomUIDataTypes = {
    textDelta: string;
    imageDelta: string;
    sheetDelta: string;
    codeDelta: string;
    //   suggestion: Suggestion;
    appendMessage: string;
    id: string;
    title: string;
    //   kind: ArtifactKind;
    clear: null;
    finish: null;
    "chat-title": string;
};

export type ChatMessage = UIMessage<
    MessageMetadata,
    CustomUIDataTypes
>;
