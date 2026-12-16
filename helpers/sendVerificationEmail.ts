import { resend } from "@/lib/resend"
import ConfirmEmail from "@/components/EmailTemplate"
import { ApiResponse } from "@/types/apiResponse"

export async function sendVerificationEmail(email: string, username: string, verifyCode: string, url: string): Promise<ApiResponse>{
    try {
         const { data, error } = await resend.emails.send({
            from: 'Acme <onboarding@resend.dev>',
            to: email,
            subject: 'anonymous feedback verification email',
            react: ConfirmEmail({username, otp: verifyCode, confirmUrl: url})
    });
        return {
            success: true,
            message: "Verification email sent successfully",
        }
    } catch (error) {
        if(error instanceof Error){
            console.log(error.message);
        }
        return {success: false, message: "Failed to send verification email"}
    }
}