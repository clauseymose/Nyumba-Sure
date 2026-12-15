"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { sendMessage } from "../services/messaging.service";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/hooks/useToast";
import { MessageCircle } from "lucide-react";

const schema = z.object({
  senderName:  z.string().min(2, "Name is required"),
  senderPhone: z.string().min(10, "Phone number is required"),
  senderEmail: z.string().email().optional().or(z.literal("")),
  message:     z.string().min(10, "Message must be at least 10 characters"),
});
type FormData = z.infer<typeof schema>;

interface MessageModalProps {
  isOpen:        boolean;
  onClose:       () => void;
  propertyId:    string;
  landlordId:    string;
  propertyTitle: string;
}

export function MessageModal({ isOpen, onClose, propertyId, landlordId, propertyTitle }: MessageModalProps) {
  const toast = useToast();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    try {
      await sendMessage({ ...data, propertyId, landlordId });
      toast.success("Message sent to landlord!");
      reset();
      onClose();
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Ask the landlord" size="md">
      <div className="mb-4 flex items-center gap-2 text-sm text-purple-700 bg-purple-50
        px-3 py-2 rounded-lg">
        <MessageCircle size={16} />
        <span className="font-medium line-clamp-1">{propertyTitle}</span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Your name" required error={errors.senderName?.message} {...register("senderName")} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Phone" type="tel" required error={errors.senderPhone?.message} {...register("senderPhone")} />
          <Input label="Email (optional)" type="email" error={errors.senderEmail?.message} {...register("senderEmail")} />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">
            Your message <span className="text-red-500">*</span>
          </label>
          <textarea
            {...register("message")}
            rows={4}
            placeholder="Ask about the property, availability, etc."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
              focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
          {errors.message && <p className="text-xs text-red-500">{errors.message.message}</p>}
        </div>
        <Button type="submit" loading={isSubmitting} fullWidth>
          Send message
        </Button>
      </form>
    </Modal>
  );
}