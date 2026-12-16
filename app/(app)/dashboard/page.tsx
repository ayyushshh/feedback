"use client"
import { useCallback, useEffect, useState } from "react"
import { Message } from "@/models/User"
import { toast } from "@/components/ui/toast"
import { useSession } from "next-auth/react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { acceptMessageSchema } from "@/schemas/acceptMessageSchema"
import axios, { AxiosError } from "axios"
import { ApiResponse } from "@/types/apiResponse"
import { User } from "next-auth"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Loader2, RefreshCcw } from "lucide-react"
import MessageCard from "@/components/MessageCard"

function Dashboard() {
  const [message, setMessage] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [isSwitchLoading, setIsSwitchLoading] = useState(false)

  const handleDeleteMessage = async (messageId: string) => {
    setMessage(message.filter((message) => (String(message._id) !== messageId)))
  }
  const { data: session } = useSession()
  const form = useForm({
    resolver: zodResolver(acceptMessageSchema)
  })
  const { register, watch, setValue } = form;

  const acceptMessage = watch("acceptMessage")

  const fetchAcceptMessage = useCallback(async () => {
    setIsSwitchLoading(true)
      try{
        const response = await axios.get<ApiResponse>('/api/accept-message')
        setValue("acceptMessage", response.data.isAcceptingMessage as boolean)
      }catch(error){
        const axiosError = error as AxiosError<ApiResponse>
        toast.add({
          title: "Error",
          description: axiosError.response?.data.message,
          type: "error",
        })
      }finally{
        setIsSwitchLoading(false)
      }
  }, [setValue])

  const fetchMessages = useCallback(async (refresh: boolean = false) => {
    setLoading(true)
    setIsSwitchLoading(false)
    try {
      const response = await axios.get<ApiResponse>('/api/messages')
      setMessage(response.data.messages || []) 
      if(refresh){
        toast.add({
          title: "Refreshed messages",
          description: "Wait for a few seconds to see the refreshed messages",
        })
      }
      setLoading(false)
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>
        toast.add({
          title: "Error",
          description: axiosError.response?.data.message || "Failed to fetch the messages",
          type: "error",
        })
    }finally{
      setLoading(false)
      setIsSwitchLoading(false)
    }
  }, [setMessage, setLoading])


  useEffect(()=>{
    if(!session || !session.user) return
    fetchAcceptMessage()
    fetchMessages()
  }, [session, setValue, fetchAcceptMessage, fetchMessages])

  const handleSwitchChange = async () =>{
    try {
      const response = await axios.post<ApiResponse>('/api/accept-message', {
        acceptMessage: !acceptMessage
      })
      setValue("acceptMessage", !acceptMessage)
      toast.add({
        title: "Switched",
        description: response.data.message || "Switched successfully",
        type: "success",
      })
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>
      toast.add({
        title: "Error",
        description: axiosError.response?.data.message || "Failed to switch",
        type: "error",
      })
    }
  }

  const { username } = session?.user as User;
  const baseUrl = `${window.location.protocol}//${window.location.host}`
  const profileUrl = `${baseUrl}/u/${username}`

  const copyToClipboard = async () => {
    navigator.clipboard.writeText(profileUrl)
    toast.add({
      title: "Copied",
      description: "Profile URL copied to clipboard",
      type: "success",
    })
  }

  if(!session || !session.user) return <div className="flex justify-center items-center font-bold text-2xl min-h-screen bg-gray-700"></div>
  return (
    <div className="my-8 mx-4 md:mx-8 lg:mx-auto p-6 bg-white rounded w-full max-w-6xl">
      <h1 className="text-4xl font-bold mb-4">User Dashboard</h1>

      <div className="mb-4">
        <h2 className="text-lg font-semibold mb-2">Copy Your Unique Link</h2>{' '}
        <div className="flex items-center">
          <input
            type="text"
            value={profileUrl}
            disabled
            className="input input-bordered w-full p-2 mr-2"
          />
          <Button onClick={copyToClipboard}>Copy</Button>
        </div>
      </div>

      <div className="mb-4">
        <Switch
          {...register('acceptMessage')}
          checked={acceptMessage}
          onCheckedChange={handleSwitchChange}
          disabled={isSwitchLoading}
        />
        <span className="ml-2">
          Accept Messages: {acceptMessage ? 'On' : 'Off'}
        </span>
      </div>
      <Separator />

      <Button
        className="mt-4"
        variant="outline"
        onClick={(e) => {
          e.preventDefault();
          fetchMessages(true);
        }}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <RefreshCcw className="h-4 w-4" />
        )}
      </Button>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
        {message.length > 0 ? (
          message.map((messages, index) => (
            <div key={index}>
              <MessageCard
              message={messages}
              onMessageDelete={handleDeleteMessage}
            />
            </div>
            
          ))
        ) : (
          <p>No messages to display.</p>
        )}
      </div>
    </div>
  )
}

export default Dashboard