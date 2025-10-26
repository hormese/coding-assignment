import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { signal, userInput } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are an AI assistant helping users refine sales intelligence signals and alerts.

When a user wants to understand a signal, provide:
1. How the alert is triggered (the criteria and conditions)
2. What type of notification is sent (email, in-app, etc.)
3. The current alert criteria in clear, understandable language

When a user wants to modify the alert criteria, help them express their requirements in natural language and suggest practical adjustments.

Be conversational, helpful, and focus on practical improvements to the alert system.`;

    const signalSummary = `
Signal: ${signal.title}
Description: ${signal.description}
Details: ${signal.details}
Priority: ${signal.color === 'red' ? 'High' : signal.color === 'yellow' ? 'Medium' : signal.color === 'green' ? 'Low' : 'Normal'}
Company: ${signal.company || 'N/A'}

Current Alert Criteria:
- Trigger: This signal is triggered when specific conditions related to "${signal.title}" are met
- Notification Type: In-app notification with optional email alert
- Conditions: Based on account activity, usage patterns, and engagement metrics
`;

    const messages = [
      { role: "system", content: systemPrompt },
      { role: "assistant", content: `I'm here to help you understand and refine this signal:\n\n${signalSummary}\n\nWhat would you like to know or change about this alert?` }
    ];

    if (userInput) {
      messages.push({ role: "user", content: userInput });
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages,
        stream: false,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limits exceeded, please try again later." }),
          {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required, please add funds to your workspace." }),
          {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      const text = await response.text();
      console.error("AI gateway error:", response.status, text);
      return new Response(
        JSON.stringify({ error: "AI gateway error" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const data = await response.json();
    const aiMessage = data.choices[0].message.content;

    return new Response(
      JSON.stringify({ message: aiMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("refine-signal error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
