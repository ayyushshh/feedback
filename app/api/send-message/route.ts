import dbConnect from "@/lib/dbConnect"
import UserModel from "@/models/User"
import { Message } from "@/models/User"

export async function POST(request: Request){
    await dbConnect();
    const { username, content } = await request.json();
    try {
        const user = await UserModel.findOne({ username });
        if(!user){
            return Response.json({
                success: false,
                message: "User not found"},
            {status: 404});
        }
        // checking user accepting the message or not
        if(!user.isAcceptingMessage){
            return Response.json({
                success: false,
                message: "User is not accepting the message"},
            {status: 403});
        }
        const newMessage : Partial<Message> = { 
            content : content as string,
            createdAt: new Date()
        }
        user.messages.push(newMessage as Message);
        await user.save()

        return Response.json({
            success: true,
            message: "Message sent successfully"
        }, { status : 200})
    } catch (error) {
        if(error instanceof Error){
            console.log(error.message || "internal server error");
        }
        return Response.json({
            success: false,
            message: "Error in sending message"
        }, { status : 500})
    }
}