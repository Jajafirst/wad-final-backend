import { getClientPromise } from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-user-role"
};

// Preflight request
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders
  });
}

// GET BOOKS
export async function GET(req) {

  const role = req.headers.get("x-user-role");

  if (!role) {
    return NextResponse.json(
      { message: "Role required" },
      { status: 400, headers: corsHeaders }
    );
  }

  const client = await getClientPromise();
  const db = client.db("library");

  const query = role === "ADMIN"
    ? {}
    : { status: { $ne: "deleted" } };

  const books = await db.collection("books").find(query).toArray();

  return NextResponse.json(books, { headers: corsHeaders });
}


// ADD BOOK
export async function POST(req) {

  const role = req.headers.get("x-user-role");

  if (role !== "ADMIN") {
    return NextResponse.json(
      { error: "Forbidden" },
      { status: 403, headers: corsHeaders }
    );
  }

  const body = await req.json();

  const client = await getClientPromise();
  const db = client.db("library");

  const newBook = {
    title: body.title,
    author: body.author,
    quantity: parseInt(body.quantity),
    location: body.location,
    status: "available",
    createdAt: new Date()
  };

  const result = await db.collection("books").insertOne(newBook);

  return NextResponse.json(
    { _id: result.insertedId, ...newBook },
    { status: 201, headers: corsHeaders }
  );
}


// UPDATE BOOK
export async function PUT(req) {

  const role = req.headers.get("x-user-role");

  if (role !== "ADMIN") {
    return NextResponse.json(
      { error: "Forbidden" },
      { status: 403, headers: corsHeaders }
    );
  }

  const body = await req.json();

  const client = await getClientPromise();
  const db = client.db("library");

  await db.collection("books").updateOne(
    { _id: new ObjectId(body._id) },
    {
      $set: {
        title: body.title,
        author: body.author,
        quantity: parseInt(body.quantity),
        location: body.location
      }
    }
  );

  return NextResponse.json(
    { message: "Book updated successfully" },
    { headers: corsHeaders }
  );
}


// DELETE BOOK
export async function DELETE(req) {

  const role = req.headers.get("x-user-role");

  if (role !== "ADMIN") {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 403, headers: corsHeaders }
    );
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  const client = await getClientPromise();
  const db = client.db("library");

  await db.collection("books").updateOne(
    { _id: new ObjectId(id) },
    { $set: { status: "deleted" } }
  );

  return NextResponse.json(
    { message: "Book deleted successfully" },
    { headers: corsHeaders }
  );
}