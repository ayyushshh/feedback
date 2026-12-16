import {z} from "zod"

export const usernameSchema = z.string().min(2, "username should be minimum 2 characters").max(20, "username must be between 2 and 20 characters").trim().regex(/^[a-zA-Z0-9]+$/, "username can only contain letters and numbers")

export const signUpSchema = z.object({
    username: usernameSchema,
    email: z.string().email({
        message: "Invalid email address"
    }).trim(),
    password: z.string().trim().min(6, {
        message: "Password must be at least 6 characters"
    })
})