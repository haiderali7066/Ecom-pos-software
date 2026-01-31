import { connectDB } from "@/lib/db";
import { Product } from "@/lib/models";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const searchParams = req.nextUrl.searchParams;
    const isFeatured = searchParams.get("isFeatured");
    const isHot = searchParams.get("isHot");
    const category = searchParams.get("category");
    const limit = Number(searchParams.get("limit") || 20);
    const skip = Number(searchParams.get("skip") || 0);

    const filter: any = {
      isActive: { $ne: false }, // ✅ SAFE FILTER
    };

    if (isFeatured === "true") filter.isFeatured = true;
    if (isHot === "true") filter.isHot = true;
    if (category) filter.category = category;

    const products = await Product.find(filter).limit(limit).skip(skip).lean(); // ⚡ faster + safer

    const total = await Product.countDocuments(filter);

    return NextResponse.json({
      products,
      total,
      page: Math.floor(skip / limit) + 1,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Products fetch error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
