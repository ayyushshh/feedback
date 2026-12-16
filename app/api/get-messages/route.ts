import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/option"
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User";
import { User } from "next-auth"
import mongoose from "mongoose";

export async function GET(){
    await dbConnect();
    const session = await getServerSession(authOptions)
    const user : User = session?.user as User
    if(!session || !session.user){
        return Response.json(
            {success: false, message: "User not authenticated"},
            {status: 401})
    }
    //this is used when you have to use aggregation pipeline in mongodb so the main thing is you can simply get the user id while using any method but for getting the data you have to use this new mongoose.types.objectId(the main reason is there is some problem with string id in aggregation pipeline)
    const userId = new mongoose.Types.ObjectId(user._id);
    try {
        const user = await UserModel.aggregate([
            { $match : { id: userId}},
            { $unwind: '$messages'},
            { $sort: { 'messages.createdAt': -1}},
            { $group: { _id: '$_id', messages: {$push: '$messages'}}}
        ])
        if(!user || user.length === 0){
            return Response.json({
                success: false,
                message: "User not found"
            }, { status: 401 })
        }
        return Response.json({
            success: true,
            message: "Messages fetched successfully",
            messages: user[0].messages
        }, { status: 200 })
    } catch (error) {
        if(error instanceof Error){
            console.log(error.message);
        }
        return Response.json({
            success: false,
            message: "Error in getting messages from the server"
        }, { status: 500 })
    }
}