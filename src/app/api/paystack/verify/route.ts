import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY || "";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const reference = searchParams.get("reference");

  if (!reference) {
    return NextResponse.json({ error: "Missing reference" }, { status: 400 });
  }

  try {
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET}`,
        },
      }
    );

    const data = await response.json();

    if (!data.status) {
      return NextResponse.json({ error: "Verification failed" }, { status: 400 });
    }

    const { status, reference: ref, amount, paid_at } = data.data;

    // Update order if payment was successful
    if (status === "success") {
      const metadata = data.data.metadata || {};
      const orderId = metadata.order_id || reference.split("-")[1];

      await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: "paid",
          paymentReference: ref,
          paystackRef: ref,
        },
      }).catch(() => {});
    }

    return NextResponse.json({
      status,
      reference: ref,
      amount: amount / 100,
      paid_at,
    });
  } catch (error) {
    console.error("Paystack verify error:", error);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
