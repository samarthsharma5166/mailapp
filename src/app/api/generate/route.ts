import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

// Initialize the Google Gen AI client inside the handler
// to ensure it picks up the latest environment variables
export async function POST(request: Request) {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });
    
    const body = await request.json();
    const { contact, company, senderContext } = body;

    if (!contact || !company) {
      return NextResponse.json(
        { error: 'Contact and company information are required.' },
        { status: 400 }
      );
    }

    const prompt = `
      You are an expert sales development representative (SDR) and email copywriter.
      Your goal is to write a highly personalized, concise, and converting cold email.

      Recipient Information:
      - Name: ${contact.first_name} ${contact.last_name}
      - Title: ${contact.title}
      - Seniority: ${contact.seniority}
      - Department: ${contact.department}
      
      Company Information:
      - Company Name: ${company.name}
      - Industry: ${company.industry}
      - Location: ${company.location?.city}, ${company.location?.state}
      
      Sender Context / Goal:
      ${senderContext || "My name is Samarth Sharma and I am a web developer reaching out to offer a custom website explicitly designed for doctors and clinics. The core feature of my websites is a fully automated appointment booking system. Features include: patients book online, time slots are automatically marked in the Google Calendar, and already booked slots immediately become unselectable to prevent double booking. My goal is to show them how this system can eliminate no-shows and front-desk admin work for their clinic. My portfolio is https://agency-website-frontend-omega.vercel.app. My phone number is 8077989856."}

      Task: Write a cold email using Sam McKenna's "Show Me You Know Me®" principles.
      Rules:
      1. Subject Line: Must be highly specific to the recipient (e.g., using their name, company, or a very niche detail). Do not make it generic. You can use plus signs (+) to break up text if necessary.
      2. First Sentence (Preview Text): Start with a direct introduction like "Hi ${contact.first_name}, we have yet to be properly introduced, but I'm Samarth Sharma" OR immediately reference something specific about them or their clinic (the "Show Me You Know Me" approach). DO NOT use generic greetings like "I hope this finds you well."
      3. Value Proposition: Focus on the challenge you solve for them (eliminating admin work, stopping double bookings), not just a list of features. Address potential objections preemptively.
      4. Call to Action (Closing): NEVER use a calendar link. NEVER suggest a specific time like "15 minutes tomorrow." Instead, propose a broad timeframe like "over the next week or two" and offer to send a calendar invite if they are interested, giving them control over the timing.
      5. Sign off with "Samarth Sharma", mentioning your portfolio at "https://agency-website-frontend-omega.vercel.app", and provide "8077989856" below the sign-off.
      6. While being thorough in the value prop, keep the email visually scannable.
      
      Format the output as a JSON object with two keys:
      {
        "subject": "The email subject line",
        "body": "The email body, formatted with HTML tags (<p>, <br/>) for line breaks if needed."
      }
      Do not wrap the JSON in markdown code blocks. Just return the raw JSON object.
    `;

    // Call the Gemini model (using gemini-2.5-flash which is lighter and has higher free tier limits)
    let response;
    try {
      response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
              temperature: 0.7,
              responseMimeType: "application/json"
          }
      });
    } catch (apiError: any) {
      if (apiError.status === 429 || apiError.message?.includes('429')) {
        throw new Error("Google Gemini API rate limit exceeded. Please wait a moment and try again, or check your API billing settings.");
      }
      throw apiError;
    }

    const aiResponseText = response.text;
    
    if (!aiResponseText) {
      throw new Error("AI returned empty response");
    }

    let parsedResponse;
    try {
        parsedResponse = JSON.parse(aiResponseText);
    } catch (e) {
        // Fallback if the AI didn't return pure JSON
        console.error("Failed to parse AI response as JSON", aiResponseText);
        parsedResponse = {
            subject: "Quick question regarding " + company.name,
            body: aiResponseText.replace(/```json|```/g, '')
        };
    }

    return NextResponse.json({ success: true, data: parsedResponse });
  } catch (error: any) {
    console.error('Error generating email:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate email strategy' },
      { status: 500 }
    );
  }
}
