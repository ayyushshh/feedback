import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User";
import { z } from "zod";
import { usernameSchema } from "@/schemas/signUpSchema";

const usernameQuerySchema = z.object({
    username: usernameSchema
})

export async function GET(request: Request){
    await dbConnect();
    try {
        // query will look like this: /api/check-username-uniqueness?username=abc
        const { searchParams } = new URL(request.url);
        const queryParam = {
            username: searchParams.get("username")
        }
        const result = usernameQuerySchema.safeParse(queryParam);
        console.log(result); //TODO: remove
        if(!result.success){
            const usernameErrors = result.error.format().username?._errors || [];
            return Response.json({
                success: false,
                message: usernameErrors?.length> 0 ? usernameErrors.join(', ') : "Invalid query parameters",
            }, { status: 400 });
        }
        const { username } = result.data;
        const existingUserVerifiedByUsername = await UserModel.findOne({
            username,
            isVerified: true
        })
        if(existingUserVerifiedByUsername){
            return Response.json({
                success: false,
                message: "Username already exists"
            }, { status: 400 })
        }
        return Response.json({
            success: true,
            message: "Username is unique"
        }, { status: 200 })
    } catch (error) {
        if(error instanceof Error){
            console.log(error.message);
        }
        console.log("Error while checking username uniqueness", error);
        return Response.json({
            success: false,
            message: "Error while checking username uniqueness"
        }, { status: 500})
    }
}