import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/option"
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User";
import { User } from "next-auth"

export async function POST(req: Request) {
    await dbConnect();
    const session = await getServerSession(authOptions)
    const user : User = session?.user as User
    if(!session || !session.user){
        return Response.json(
            {success: false, message: "User not authenticated"},
            {status: 401})
    }
    const userId = user._id;
    const { acceptMessage } = await req.json();
    try {
        const updatedUser = await UserModel.findByIdAndUpdate(
            userId,
            { isAcceptingMessage: acceptMessage},
            { new: true}
        )
        if(!updatedUser){
            return Response.json({
                success: false,
                message: "User not found"
            }, {status: 404})
        }
        return Response.json({
            success: true,
            message: "Message accepted successfully",
            user: updatedUser
        }, {status: 200})
    }catch (error) {
        if(error instanceof Error){
            console.log(error.message || "failed to accept message from the user");
        }
        return Response.json({
            success: false,
            message: "Failed to accept message"
        }, {status: 500})
    }
}

export async function GET(){
    await dbConnect();
    try {
        const session = await getServerSession(authOptions)
        const user : User = session?.user as User
        if(!session || !session.user){
            return Response.json(
                {success: false, message: "User not authenticated"},
                {status: 401})
        }
        const userId = user._id;
        const userDetails = await UserModel.findById(userId);
        if(!userDetails){
            return Response.json({
                success: false,
                message: "User not found"
            }, {status: 404})
        }
        return Response.json({
            success: true,
            message: "User details fetched successfully",
            isAcceptingMessage: userDetails.isAcceptingMessage
        }, {status: 200})
    } catch (error) {
        if(error instanceof Error){
            console.log(error.message);
        }
        return Response.json({
            success: false,
            message: "Error in getting isAcceptingMessage status from the server"
        }, {status: 500})
    }
}