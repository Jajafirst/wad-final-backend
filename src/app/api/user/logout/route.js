import corsHeaders from "@/lib/cors";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "mydefaulyjwtsecret"; // Match your login secret

export async function OPTIONS(req) {
  return new Response(null, {
    status: 200,
    headers: corsHeaders,
  });
}

export async function POST(req) {
  // 1. EXAM REQUIREMENT: Ensure the user is authenticated before allowing the operation
  const authHeader = req.headers.get('authorization');
  let isAuth = false;
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      jwt.verify(token, JWT_SECRET);
      isAuth = true;
    } catch (error) {
      // Token is invalid or expired
    }
  }

  if (!isAuth) {
    return NextResponse.json({
      message: "Unauthorized: You must be logged in to log out."
    }, {
      status: 401,
      headers: corsHeaders
    });
  }

  // 2. Clear the JWT cookie by setting it to empty and expired
  const response = NextResponse.json({
    message: "Logout successful"
  }, {
    status: 200,
    headers: corsHeaders
  });

  response.cookies.set("token", "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure: process.env.NODE_ENV === "production"
  });

  return response;
}