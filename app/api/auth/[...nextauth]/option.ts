import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import dbConnect from "@/lib/dbConnect"
import UserModel from "@/models/User"

export const authOptions : NextAuthOptions = {
    providers:[
        CredentialsProvider({
            id: "credentials",
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email", placeholder: "example@example.com" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials: any): Promise<any>{
                await dbConnect();
                try {
                    const user = await UserModel.findOne({
                        $or: [
                            { email: credentials.identifier },
                            { username: credentials.identifier }
                        ]
                    }) 
                    if(!user){
                        throw new Error("No user found with this email or username")
                    }
                    if(!user.isVerified){
                        throw new Error("please verify your account")
                    }
                    const isPasswordValid = await bcrypt.compare(credentials.password, user.password)
                    if(!isPasswordValid){
                        throw new Error("Invalid password")
                    }
                    return user
                } catch (error: any) {
                    throw new Error(error)
                }
            }
        })
    ],
    callbacks:{
        async session({ session, token }) {
            if(token){
                session.user._id = token._id,
                session.user.username = token.username,
                session.user.isVerified = token.isVerified,
                session.user.isAcceptingMessage = token.isAcceptingMessage
            }
            return session
        },
        async jwt({ token, user }) {
            if(user){
                token._id = user._id?.toString(),
                token.username = user.username,
                token.isVerified = user.isVerified,
                token.isAcceptingMessage = user.isAcceptingMessage
            }
            return token
        }
    },
    pages: {
        signIn: "/signin"
    },
    session: {
        strategy: 'jwt'
    },
    secret: process.env.JWT_SECRET_KEY
}