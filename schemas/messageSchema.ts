import { z } from "zod";

export const messageSchema = z.object({
    content: z.string().trim().min(10, {
        message: "Message must be at least 10 characters"
    }).max(300, {
        message: "Message must be less than 300 characters"
    })
})