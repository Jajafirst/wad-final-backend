import corsHeaders from "@/lib/cors";
import { getClientPromise } from "@/lib/mongodb";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: corsHeaders,
  });
}

export async function POST(req) {
  try {
    const data = await req.json();
    const { username, email, password, role } = data;

    if (!username || !email || !password) {
      return NextResponse.json({ message: "Missing data" }, { status: 400, headers: corsHeaders });
    }

    const client = await getClientPromise();
    const db = client.db("library"); // Ensure this matches your Atlas DB name
    
    // Hash the password for security
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await db.collection("users").insertOne({
      username,
      email,
      password: hashedPassword,
      role: role || "USER",
      status: "ACTIVE"
    });

    return NextResponse.json({ id: result.insertedId }, { status: 201, headers: corsHeaders });

  } catch (error) {
    console.error("Registration Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders });
  }
}