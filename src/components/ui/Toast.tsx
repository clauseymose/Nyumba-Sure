"use client";
// Toast is handled globally by react-hot-toast in AppProvider.
// This file exports a typed helper for inline use.
import toast from "react-hot-toast";

export const showToast = {
  success: (msg: string) => toast.success(msg),
  error:   (msg: string) => toast.error(msg),
  info:    (msg: string) => toast(msg, { icon: "ℹ️" }),
};