import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User";
import { verifySchema } from "@/schemas/verifySchema";
import { usernameSchema } from "@/schemas/signUpSchema";
import { z } from "zod";

const usernameQuerySchema = z.object({
    username: usernameSchema
})


export async function POST(request: Request){
    await dbConnect();
    try {
        const { username, code } = await request.json();
        const decodedUsername = decodeURIComponent(username);
        const result = verifySchema.safeParse({ code });
        const usernameResult = usernameQuerySchema.safeParse({ username: decodedUsername });
        if(!usernameResult.success){
            const usernameError = usernameResult.error.format().username?._errors
            return Response.json({
                success: false,
                message: usernameError || "Error while checking username"
            }, { status: 400 })
        }
        if(!result.success){
            const verifyCodeError = result.error.format().code?._errors
            return Response.json({
                success: false,
                message: verifyCodeError || "Error while verifying code"
            }, { status: 400 })
        }
        const user = await UserModel.findOne({
            username: usernameResult.data.username,
            verificationCode: result.data.code
        })
        if(!user){
            return Response.json({
                success: false,
                message: "Username does not exist"
            }, { status: 400 })
        }
        const isCodeValid = user.verifyCode == result.data.code;
        const isCodeExpired = new Date(user.verifyCodeExpiry) > new Date()
        if(isCodeValid || isCodeExpired){
            user.isVerified = true;
            await user.save();
            return Response.json({
                success: true,
                message: "User verified successfully"
            }, { status: 200 })
        }else if(!isCodeExpired){
            return Response.json({
                success: false,
                message: "Verification code expired. Please signup again"
            }, { status: 400 })
        }
        return Response.json({
            success: false,
            message: "Invalid verification code"
        }, { status: 400 })

    } catch (error) {
        if(error instanceof Error){
            console.log(error.message);
        }
        console.log("Error while verifying code", error);
        return Response.json({
            success: false,
            message: "Error while verifying code"
        }, { status: 500 })
    }
}