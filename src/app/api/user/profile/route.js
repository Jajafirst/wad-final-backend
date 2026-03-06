// REFERENCE: This file is provided as a user registration example.
// Students must implement authentication and role-based logic as required in the exam.
import corsHeaders from "@/lib/cors";
import { getClientPromise } from "@/lib/mongodb";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken"; 

const JWT_SECRET = process.env.JWT_SECRET || "mydefaulyjwtsecret";

export async function OPTIONS(req) {
  return new Response(null, {
    status: 200,
    headers: corsHeaders,
  });
}

export async function GET (req) {
  
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401, headers: corsHeaders });
  }

  let user;
  try {
    const token = authHeader.split(' ')[1];
    user = jwt.verify(token, JWT_SECRET); 
  } catch (error) {
    return NextResponse.json({ message: "Invalid token" }, { status: 401, headers: corsHeaders });
  }

  try {
    const client = await getClientPromise();
    const db = client.db("library"); // Replaced <your-database>
    
    const email = user.email; 
    
    const profile = await db.collection("users").findOne({ email }); // Replaced <user-collection>
    
    return NextResponse.json(profile, {
      headers: corsHeaders
    })
  }
  catch(error) {
    return NextResponse.json(error.toString(), {
      headers: corsHeaders
    })
  }
}