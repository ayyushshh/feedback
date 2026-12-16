"use client"

import { useParams } from "next/navigation"
import { useRouter } from "next/router"
import { toast } from "@/components/ui/toast"
import axios, { AxiosError } from "axios"
import { useForm } from "react-hook-form"
import { Form, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import * as z from "zod"
import { verifySchema } from "@/schemas/verifySchema"
import { zodResolver } from "@hookform/resolvers/zod"
import { ApiResponse } from "@/types/apiResponse"
import { Input } from "@/components/ui/input"
import { Button } from "@react-email/components"

function VerifyAccount() {
    const router = useRouter()
    const params = useParams<{username: string}>()

    const form = useForm<z.infer<typeof verifySchema>>({
        resolver: zodResolver(verifySchema),
        defaultValues: {
          code: '',
        },
      })

    const onSubmit = async (data: z.infer<typeof verifySchema>) => {
        try{
            const response = await axios.post(`/api/verify-code`, {
                username: params.username,
                code: data.code
            })
            if(response.data.success){
                toast.add({
                    type: "success",
                    title: "Verification Successful",
                    description: response.data.message
                })
                router.replace(`/signin`)
            }
        }catch(error){
            console.error("error while signing up", error)
                const axiosError = error as AxiosError<ApiResponse>;
                toast.add({
                type: "error",
                title: axiosError.response?.data.message || "Error while verifying code",
                priority: "high",
            })
        }
    }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
        <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-md">
            <div className="text-center">
                <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-6">
                    Verify Your Account
                </h1>
                <p className="mb-4">Enter the verification code sent to your email</p>
            </div>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                        name="code"
                        control={form.control}
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Verification Code</FormLabel>
                            <Input {...field} name="code" />
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                        <Button type='submit'>
                            Verify
                       </Button>
                </form>
            </Form>
        </div>
    </div>
  )
}

export default VerifyAccount