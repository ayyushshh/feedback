//todo: add error handling and fix every issue
import { groq } from '@ai-sdk/groq';
import { streamText } from 'ai';
import Groq from "groq-sdk";

export const runtime = 'edge';
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(request : Request) {
  try {
    const prompt =
      "Create a list of three open-ended and engaging questions formatted as a single string. Each question should be separated by '||'. These questions are for an anonymous social messaging platform, like Qooh.me, and should be suitable for a diverse audience. Avoid personal or sensitive topics, focusing instead on universal themes that encourage friendly interaction. For example, your output should be structured like this: 'What’s a hobby you’ve recently started?||If you could have dinner with any historical figure, who would it be?||What’s a simple thing that makes you happy?'. Ensure the questions are intriguing, foster curiosity, and contribute to a positive and welcoming conversational environment.";

    // Llama 3.3 70B runs on Groq's free tier with zero subscription cost
    const result = streamText({
        model: groq('llama-3.3-70b-versatile'),
        prompt,
        temperature: 0.7,
        maxOutputTokens: 200,
        onFinish: ({ text, usage }) => {
            console.log('final output:', text);
            console.log('Usage:', usage);
        }
    });
    // Returns a native text stream response formatted for Next.js App Router
    return result.toTextStreamResponse();
  } catch (error) {
    console.error('Error:', error);
    if(error instanceof Error) {
    console.error('An unexpected error occurred:', error);
    }
        return Response.json({
            success: false,
            message: 'An unexpected error occurred. Please try again later.'
        }, { status: 500 });
  }     
}