export async function DELETE(req, { params }) {
  const { id } = params;
  const role = req.headers.get("x-user-role");

  if (role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const client = await getClientPromise();
  const db = client.db("library");

  // Soft Delete Logic: Update status instead of deleting
  await db.collection("books").updateOne(
    { _id: new ObjectId(id) },
    { $set: { status: "deleted" } }
  );

  return NextResponse.json({ message: "Book soft-deleted successfully" });
}