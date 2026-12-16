import dbConnect from "@/lib/dbConnect"
import UserModel from "@/models/User"
import bcrypt from "bcryptjs"
import { sendVerificationEmail } from "@/helpers/sendVerificationEmail"
import { signUpSchema } from "@/schemas/signUpSchema"
// import { NextResponse, NextRequest } from "next/server"

export async function POST(request: Request) {
    await dbConnect();
    try {
        const { username, email, password } = await request.json();
        const isValid = signUpSchema.safeParse({
            username,
            email,
            password
        });
        // const url = request.nextUrl
        if(!isValid.success){
            return Response.json({
                success: false,
                message: isValid.error.issues[0]?.message || "Error while doing signup"
            },{
                status: 400
            })
        }
        const existingUserVerifiedByUsername = await UserModel.findOne({
            username,
            isVerified: true
        })
        if(existingUserVerifiedByUsername){
            return Response.json({
                success: false,
                message: "Username already exists"
            },{
                status: 400
            })
        }
        const existingUserByEmail = await UserModel.findOne({
            email,
        })
        const verifyCode =  Math.floor(100000 + Math.random() * 900000).toString();
        if(existingUserByEmail){
            if(existingUserByEmail.isVerified){
                return Response.json({
                    success: false,
                    message: "Email already exists"
                },{
                    status: 400
                })
            }else{
                const hashedPassword = await bcrypt.hash(password, 10);
                existingUserByEmail.password = hashedPassword;
                existingUserByEmail.verifyCode = verifyCode;
                existingUserByEmail.verifyCodeExpiry = new Date(Date.now() + 60 * 60 * 1000);
                await existingUserByEmail.save();
            }
        }else{
            const hashedPassword = await bcrypt.hash(password, 10);
            const expiryDate = new Date();
            expiryDate.setHours(expiryDate.getHours() + 1);

            const newUser = new UserModel({
                username,
                email,
                password: hashedPassword,
                verifyCode,
                verifyCodeExpiry: expiryDate,
                isVerified: false,
                isAcceptingMessage: true,
                messages: []
            })
            await newUser.save();
        }
        const emailResponse = await sendVerificationEmail(email, username, verifyCode, '');
        if(!emailResponse.success){
            return Response.json({
                success: false,
                message: emailResponse.message || "Error while sending email"
            },{
                status: 500
            })
        }
        return Response.json({
            success: true,
            message: "User registered successfully and verification email sent successfully"
        }, { status: 200})
    } catch (error) {
        if(error instanceof Error){
            console.log('Error registering user', error.message);
        }
        return Response.json({
           success: false,
           message: "Error while doing signup"
        },{
            status: 500
        })
    }
}