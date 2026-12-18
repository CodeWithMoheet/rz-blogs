import { writeClient } from "@/sanity/lib/write-client";
import { client as readClient } from "@/sanity/lib/client"; // If you have a read client; else use writeClient for fetch too
import slugify from "slugify";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.N8N_API_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { title, description, category, image, pitch, author } = body;

    // author: { name: string, image: string }
    if (!title || !description || !category || !image || !pitch) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (!author?.name || !author?.image) {
      return NextResponse.json({ error: "Missing author fields" }, { status: 400 });
    }

    // 1. Try to find existing author by name
    const authorQuery = `*[_type == "author" && name == $name][0]{_id}`;
    let existingAuthor = await writeClient.fetch(authorQuery, { name: author.name });
    let authorId = existingAuthor?._id;

    // 2. If not found, create new author
    if (!authorId) {
      const newAuthor = await writeClient.create({
        _type: "author",
        name: author.name,
        image: author.image,
      });
      authorId = newAuthor._id;
    }

    // 3. Create the blog with author as a reference
    const slug = slugify(title, { lower: true, strict: true });

    const result = await writeClient.create({
      _type: "startup",
      title,
      description,
      category,
      image,
      slug: { _type: "slug", current: slug },
      pitch,
      author: {
        _type: "reference",
        _ref: authorId,
      },
    });

    return NextResponse.json({ output: "Pitch added successfully!", result });
  } catch (err) {
    console.error("API Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
