import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/dbConnect'; // Adjust path if needed
import Book from '../../../models/Book';       // Adjust path if needed
import jwt from 'jsonwebtoken';

// Helper function to authenticate the user
const authenticate = (req) => {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  try { return jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET); } 
  catch (error) { return null; }
};

export async function OPTIONS(req) {
  return NextResponse.json({}, { 
    status: 200, 
    headers: { 
      'Access-Control-Allow-Origin': '*', 
      'Access-Control-Allow-Methods': 'POST, OPTIONS', 
      'Access-Control-Allow-Headers': 'Content-Type, Authorization' 
    } 
  });
}

export async function POST(req) {
  await dbConnect();

  // 1. Authentication Check (Any logged-in user can borrow)
  const user = authenticate(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized: You must be logged in to borrow.' }, { status: 401 });
  }

  try {
    // Get the book ID from the request body sent by the frontend
    const { bookId } = await req.json();

    if (!bookId) {
      return NextResponse.json({ error: 'Book ID is required' }, { status: 400 });
    }

    // 2. Find the requested book
    const book = await Book.findById(bookId);

    // 3. Ensure book exists and isn't soft-deleted
    if (!book || book.status === 'deleted') {
      return NextResponse.json({ error: 'Book not found or no longer available' }, { status: 404 });
    }

    // 4. Check if there are enough copies to borrow
    if (book.quantity <= 0) {
      return NextResponse.json({ error: 'This book is currently out of stock' }, { status: 400 });
    }

    // 5. Update the quantity (Decrease by 1)
    book.quantity -= 1;
    await book.save();

    // (Optional: If your requirements need you to track WHO borrowed it, 
    // you would also create a "BorrowTransaction" document here using user.id)

    return NextResponse.json({ 
      message: 'Book borrowed successfully', 
      remainingQuantity: book.quantity 
    }, { status: 200 });

  } catch (error) {
    console.error("Borrow error:", error);
    return NextResponse.json({ error: 'Failed to process borrow request' }, { status: 500 });
  }
}