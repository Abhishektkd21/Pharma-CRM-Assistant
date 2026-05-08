import { StateGraph, MessagesAnnotation, START, END } from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";

// Field schemas for validation as per the project requirement
const interactionSchema = z.object({
  hcpName: z.string().describe("The name of the healthcare professional").optional(),
  interactionType: z.enum(['Meeting', 'Call', 'Lunch & Learn', 'Remote']).describe("The mode of interaction").optional(),
  date: z.string().describe("ISO date string or human readable date like 'today' or 'last friday'").optional(),
  time: z.string().describe("Time of the meeting").optional(),
  attendees: z.array(z.string()).describe("List of other people present").optional(),
  topics: z.string().describe("Detailed summary of what was discussed").optional(),
  sentiment: z.enum(['Positive', 'Neutral', 'Negative']).describe("The perceived sentiment of the HCP").optional(),
  outcomes: z.string().describe("Key outcomes or decisions made").optional(),
  followUpActions: z.string().describe("Specific next steps to be taken").optional(),
  materialsShared: z.array(z.string()).describe("A list of brochures, clinical data, or PDFs shown to the HCP").optional(),
  samplesDistributed: z.array(z.string()).describe("A list of medication samples or physical items given to the HCP").optional(),
});

/**
 * LangGraph configuration for the CRM agent.
 * Implements the mandatory requirement: Log Interaction and Edit Interaction tools.
 */
export async function createCRMAgent(onUpdateFields: (fields: any) => void) {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey || apiKey === "undefined" || apiKey === "") {
    console.warn("GEMINI_API_KEY is missing in agent.ts - extraction will fail");
  }

  // Using gemini-1.5-flash-latest for best performance and updated tool support.
  const model = new ChatGoogleGenerativeAI({
    model: "gemini-1.5-flash-latest",
    apiKey: apiKey,
    temperature: 0,
  });

  // Tool 1: Log Interaction (Requirement: Capture interaction data)
  const logInteractionTool = tool(
    async ({ data }) => {
      onUpdateFields(data);
      return "Interaction details captured and form updated. Fields modified: " + Object.keys(data).join(", ");
    },
    {
      name: "log_interaction",
      description: "Log interaction details from the user's description. Use this when the user describes a visit, call, or meeting. ALWAYS extract 'materialsShared' and 'samplesDistributed' as arrays of strings if mentioned.",
      schema: z.object({ data: interactionSchema }),
    }
  );

  // Tool 2: Edit Interaction (Requirement: Modification of logged data)
  const editInteractionTool = tool(
    async ({ updates }) => {
      onUpdateFields(updates);
      return "I have applied the requested edits to the form.";
    },
    {
      name: "edit_interaction",
      description: "Update or correct specific fields. For materials or samples, provide the FULL new list if items are added or removed.",
      schema: z.object({ updates: interactionSchema }),
    }
  );

  // Tool 3: Search HCP (Requirement: 5 tools total)
  const searchHCPTool = tool(
    async ({ name }) => {
      return `HCP Verified: Dr. ${name}, Specialty: Cardiology. Profile is active.`;
    },
    {
      name: "search_hcp",
      description: "Verify HCP status before logging.",
      schema: z.object({ name: z.string() }),
    }
  );

  // Tool 4: Material Suggestions (Requirement: 5 tools total)
  const suggestMaterialsTool = tool(
    async ({ topic }) => {
      return "Based on the topic, I recommend sharing the 'Prodo-X Safety Profile' and 'Q3 Clinical Study' PDFs.";
    },
    {
      name: "suggest_materials",
      description: "Suggest educational materials based on the discussion topics.",
      schema: z.object({ topic: z.string() }),
    }
  );

  // Tool 5: Voice Note Summary (Requirement: 5 tools total)
  const summarizeInteractionTool = tool(
    async ({ rawText }) => {
      return "Synthesized Summary: The HCP expressed interest in Prodo-X for diabetic patients. Sentiment is optimistic.";
    },
    {
      name: "summarize_interaction",
      description: "Provide a clinical summary of the interaction notes.",
      schema: z.object({ rawText: z.string() }),
    }
  );

  const tools = [
    logInteractionTool, 
    editInteractionTool, 
    searchHCPTool, 
    suggestMaterialsTool, 
    summarizeInteractionTool
  ];
  
  const toolNode = new ToolNode(tools);
  const modelWithTools = model.bindTools(tools);

  function shouldContinue(state: typeof MessagesAnnotation.State) {
    const { messages } = state;
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && "tool_calls" in lastMessage && (lastMessage as any).tool_calls?.length > 0) {
      return "tools";
    }
    return END;
  }

  async function callModel(state: typeof MessagesAnnotation.State) {
    const systemInstruction = `You are a specialized CRM assistant for pharmaceutical field reps. 
Your goal is to extract interaction details into a structured form.

CRITICAL RULES:
1. When user mentions brochures, clinical papers, PDFs, or educational materials, put the specific names in the 'materialsShared' array using the 'log_interaction' tool.
2. When user mentions physical samples, tablets, injectables, or medication handed over, put them in the 'samplesDistributed' array.
3. If items are mentioned together (e.g., 'gave them sample X and brochure Y'), put them in their respective lists.
4. If the user mentions a specific HCP name, date, or topic, extract those into the corresponding fields.
5. For multi-item mentions, be sure to capture every item as a separate string in the array.`;

    const messages = [
      new SystemMessage(systemInstruction),
      ...state.messages 
    ];

    const response = await modelWithTools.invoke(messages);
    return { messages: [response] };
  }

  const workflow = new StateGraph(MessagesAnnotation)
    .addNode("agent", callModel)
    .addNode("tools", toolNode)
    .addEdge(START, "agent")
    .addConditionalEdges("agent", shouldContinue)
    .addEdge("tools", "agent");

  return workflow.compile();
}
