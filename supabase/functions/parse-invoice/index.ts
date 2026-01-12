import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ParsedInvoice {
  invoice_date: string;
  supplier_name: string;
  total_amount: number;
  vat_amount: number;
  success: boolean;
  error?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      console.error("No file provided in request");
      return new Response(
        JSON.stringify({ success: false, error: "No file provided" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    console.log(`Processing file: ${file.name}, type: ${file.type}, size: ${file.size}`);

    const fileBuffer = await file.arrayBuffer();
    const base64File = btoa(
      new Uint8Array(fileBuffer).reduce(
        (data, byte) => data + String.fromCharCode(byte),
        ""
      )
    );

    const fileType = file.type;
    let dataUrl = "";

    if (fileType.startsWith("image/")) {
      dataUrl = `data:${fileType};base64,${base64File}`;
    } else {
      console.error(`Unsupported file type: ${fileType}`);
      return new Response(
        JSON.stringify({ success: false, error: "Unsupported file type. Please use JPG or PNG images." }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
    
    if (!openaiApiKey) {
      console.error("OPENAI_API_KEY environment variable not set");
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "AI service not configured. Please configure OPENAI_API_KEY in Supabase Edge Function secrets and enter invoice details manually." 
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    console.log("Calling OpenAI API...");

    const messages = [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `You are an AI assistant specialized in extracting information from invoices. Analyze this invoice image and extract the following information in JSON format:

{
  "invoice_date": "YYYY-MM-DD format",
  "supplier_name": "company or vendor name",
  "total_amount": numeric value without currency symbols,
  "vat_amount": numeric VAT/tax amount without currency symbols (0 if not found)
}

Only respond with the JSON object, nothing else. If you cannot find a field, use reasonable defaults: empty string for text fields, 0 for numeric fields, and today's date for invoice_date.`,
          },
          {
            type: "image_url",
            image_url: {
              url: dataUrl,
            },
          },
        ],
      },
    ];

    const openaiResponse = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiApiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o",
          messages: messages,
          max_tokens: 500,
        }),
      }
    );

    if (!openaiResponse.ok) {
      const errorText = await openaiResponse.text();
      console.error("OpenAI API error:", openaiResponse.status, errorText);

      let userMessage = "Failed to parse invoice. Please enter details manually.";
      try {
        const errorData = JSON.parse(errorText);
        if (errorData.error?.message) {
          console.error("OpenAI error message:", errorData.error.message);
          if (errorData.error.message.includes("model")) {
            userMessage = "AI model not accessible. Please enter details manually.";
          }
        }
      } catch (e) {
        console.error("Could not parse error response");
      }

      return new Response(
        JSON.stringify({
          success: false,
          error: userMessage
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const openaiData = await openaiResponse.json();
    console.log("OpenAI response received:", JSON.stringify(openaiData));
    
    const content = openaiData.choices[0]?.message?.content;

    if (!content) {
      console.error("No content in OpenAI response");
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "No data extracted. Please enter details manually." 
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    console.log("Extracted content:", content);

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error("Could not find JSON in response");
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "Could not parse invoice data. Please enter details manually." 
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const extractedData = JSON.parse(jsonMatch[0]);
    console.log("Parsed data:", extractedData);

    const result: ParsedInvoice = {
      invoice_date: extractedData.invoice_date || new Date().toISOString().split('T')[0],
      supplier_name: extractedData.supplier_name || "",
      total_amount: parseFloat(extractedData.total_amount) || 0,
      vat_amount: parseFloat(extractedData.vat_amount) || 0,
      success: true,
    };

    console.log("Returning result:", result);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error parsing invoice:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: `An error occurred while parsing: ${error.message}. Please enter details manually.` 
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});