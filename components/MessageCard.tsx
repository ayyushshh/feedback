"use client"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import { Message } from "@/models/User"
import axios from "axios"
import { toast } from "@/components/ui/toast"

type MessageCardProps = {
  message: Message;
  onMessageDelete: (messageId : string) => void;
}


function MessageCard({ message, onMessageDelete} : MessageCardProps) {
  const handleDeleteConfirm = async() => {
    const messageId = String(message._id)
    const response = await axios.delete(`/api/delete-message/${message._id}`)
    if(response.data.success){
      toast.add({
        type: "success",
        title: "Message Deleted Successfully",
        description: response.data.message
      })
    }
    onMessageDelete(messageId)
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>Card Title</CardTitle>
          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="destructive"><X className="w-5 h-5"/></Button>} />
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your
                  account from our servers.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteConfirm} >Continue</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        <CardDescription>Card Description</CardDescription>
        <CardAction>Card Action</CardAction>
      </CardHeader>
      <CardContent>
        <p>Card Content</p>
      </CardContent>
</Card>
  )
}

export default MessageCard