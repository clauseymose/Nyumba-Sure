import { authOptions } from "@/lib/auth";
import NextAuth from "next-auth";
import { NextRequest } from "next/server";

const handler = NextAuth(authOptions);

export async function GET(req: NextRequest, context: { params: { nextauth: string[] } }) {
  return handler(req as any, context as any);
}

export async function POST(req: NextRequest, context: { params: { nextauth: string[] } }) {
  return handler(req as any, context as any);
}