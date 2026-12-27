import { NextResponse } from "next/server";
import { z } from "zod";
import { mutatePortfolioDb } from "@/lib/db";
import { generateId } from "@/lib/utils";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  subject: z.string().trim().min(3, "Please enter a brief subject.").max(140),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(3000),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input." },
        { status: 400 }
      );
    }

    const newMessage = await mutatePortfolioDb((draft) => {
      const msg = {
        id: generateId("msg"),
        ...parsed.data,
        read: false,
        createdAt: new Date().toISOString(),
      };
      draft.messages.unshift(msg);
      return msg;
    });

    return NextResponse.json({ success: true, id: newMessage.id }, { status: 201 });
  } catch (err) {
    console.error("Contact POST error:", err);
    return NextResponse.json({ error: "Could not send message right now." }, { status: 500 });
  }
}
