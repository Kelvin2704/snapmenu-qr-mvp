import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import type { ExtractedMenuResult } from "@/types/menu";

const MAX_FILES = 3;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const SAMPLE_MENUS: Record<string, ExtractedMenuResult> = {
  pho: {
    shopName: "Bún Bò Huế Cô Ba",
    source: "demo",
    categories: [
      {
        name: "Bún Bò & Phở",
        items: [
          {
            name: "Bún Bò Huế Đặc Biệt",
            price: "65.000đ",
            description: "Bắp bò, giò heo, chả cua, huyết",
          },
          {
            name: "Bún Bò Tái Nạm",
            price: "55.000đ",
            description: "Thịt bò tươi thái mỏng, nước dùng mắm ruốc Huế",
          },
          {
            name: "Bún Chả Cua",
            price: "50.000đ",
            description: "Chả cua nhà làm thơm ngọt",
          },
        ],
      },
      {
        name: "Món Kèm & Nước",
        items: [
          {
            name: "Chả Cây Huế (Thêm)",
            price: "15.000đ",
            description: null as unknown as string,
          },
          {
            name: "Trà Tắc Xí Muội",
            price: "18.000đ",
            description: "Chua ngọt giải ngấy",
          },
        ],
      },
    ],
  },
  cafe: {
    shopName: "Tiệm Cà Phê Sân Vườn Mộc",
    source: "demo",
    categories: [
      {
        name: "Cà Phê Phin & Máy",
        items: [
          {
            name: "Cà Phê Sữa Đá Sài Gòn",
            price: "29.000đ",
            description: "Robusta rang mộc đậm đà",
          },
          {
            name: "Bạc Xỉu Cốt Dừa",
            price: "35.000đ",
            description: "Béo thơm cốt dừa Bến Tre",
          },
          {
            name: "Cold Brew Cam Vàng",
            price: "42.000đ",
            description: "Ủ lạnh 18 tiếng cùng cam tươi",
          },
        ],
      },
      {
        name: "Bánh Ngọt Kèm",
        items: [
          {
            name: "Bánh Sừng Bò Trứng Muối",
            price: "32.000đ",
            description: "Nướng giòn mỗi sáng",
          },
        ],
      },
    ],
  },
  spa: {
    shopName: "Nắng Nail & Gội Đầu Dưỡng Sinh",
    source: "demo",
    categories: [
      {
        name: "Chăm Sóc Móng",
        items: [
          {
            name: "Cắt Da + Sơn Gel Trơn",
            price: "120.000đ",
            description: "Bảo hành bong tróc 7 ngày",
          },
          {
            name: "Úp Móng + Thiết Kế Hàn Quốc",
            price: "250.000đ",
            description: "Bao gồm vẽ hoa / đính đá cơ bản",
          },
        ],
      },
      {
        name: "Gội Đầu Thư Giãn",
        items: [
          {
            name: "Gội Đầu Thảo Dược (45 phút)",
            price: "149.000đ",
            description: "Massage cổ vai gáy + đắp mặt nạ",
          },
          {
            name: "Combo Gội + Ngâm Chân Thuốc Bắc",
            price: "199.000đ",
            description: "Thư giãn toàn thân 60 phút",
          },
        ],
      },
    ],
  },
};

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") || "";

    // Sample preset mode for quick testing
    if (contentType.includes("application/json")) {
      const body = (await request.json()) as { samplePreset?: string };
      const presetKey = body.samplePreset || "pho";
      const sample = SAMPLE_MENUS[presetKey] || SAMPLE_MENUS.pho;
      return NextResponse.json(sample);
    }

    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json(
        { error: "Định dạng yêu cầu không hợp lệ. Vui lòng gửi ảnh menu." },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const files = formData
      .getAll("images")
      .filter((entry): entry is File => entry instanceof File);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "Vui lòng chọn ít nhất 1 ảnh menu hoặc bảng giá." },
        { status: 400 }
      );
    }

    if (files.length > MAX_FILES) {
      return NextResponse.json(
        { error: `Chỉ hỗ trợ tối đa ${MAX_FILES} ảnh mỗi lần trích xuất.` },
        { status: 400 }
      );
    }

    for (const file of files) {
      if (!ALLOWED_MIME_TYPES.has(file.type)) {
        return NextResponse.json(
          {
            error: `Định dạng ảnh "${file.name}" không hỗ trợ. Chỉ nhận JPG, PNG hoặc WebP.`,
          },
          { status: 400 }
        );
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json(
          {
            error: `Ảnh "${file.name}" vượt quá 5MB. Vui lòng chọn ảnh nhẹ hơn.`,
          },
          { status: 400 }
        );
      }
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Fallback gracefully in local/demo environments without GEMINI_API_KEY
      return NextResponse.json({
        ...SAMPLE_MENUS.pho,
        source: "demo",
      } satisfies ExtractedMenuResult);
    }

    const imageParts = await Promise.all(
      files.map(async (file) => {
        const arrayBuffer = await file.arrayBuffer();
        const base64 = Buffer.from(arrayBuffer).toString("base64");
        return {
          inlineData: {
            data: base64,
            mimeType: file.type,
          },
        };
      })
    );

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            ...imageParts,
            {
              text: [
                "Bạn là trợ lý số hóa menu/bảng giá cho chủ quán Việt Nam.",
                "Hãy đọc kỹ tất cả ảnh menu/bảng giá được cung cấp và trích xuất thành JSON có cấu trúc.",
                "- Giữ nguyên tên món/dịch vụ bằng tiếng Việt có dấu chuẩn xác.",
                "- Giá giữ nguyên định dạng dễ đọc kiểu Việt Nam (ví dụ: '45.000đ', '120.000đ', hoặc 'Liên hệ' nếu không ghi giá).",
                "- Gom nhóm các món vào các danh mục (categories) hợp lý. Nếu menu không chia mục rõ ràng, tạo danh mục 'Thực Đơn Chính'.",
                "- Nếu thấy tên quán trên ảnh, điền vào shopName.",
              ].join("\n"),
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            shopName: {
              type: Type.STRING,
              description: "Tên cửa hàng/quán nếu có trên ảnh menu",
            },
            categories: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  items: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        price: { type: Type.STRING },
                        description: { type: Type.STRING },
                      },
                      required: ["name", "price"],
                    },
                  },
                },
                required: ["name", "items"],
              },
            },
          },
          required: ["categories"],
        },
      },
    });

    const rawText = response.text || "{}";
    const parsed = JSON.parse(rawText) as {
      shopName?: string;
      categories?: ExtractedMenuResult["categories"];
    };

    const result: ExtractedMenuResult = {
      shopName: parsed.shopName,
      categories: Array.isArray(parsed.categories) ? parsed.categories : [],
      source: "gemini",
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("[extract-menu] error:", error);
    return NextResponse.json(
      {
        error:
          "Không thể trích xuất menu lúc này. Vui lòng thử lại với ảnh rõ nét hơn.",
      },
      { status: 500 }
    );
  }
}
