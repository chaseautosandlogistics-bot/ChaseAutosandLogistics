import { connectDB, isDbConfigured } from "@/lib/db";
import { WebsiteContent } from "@/models/WebsiteContent";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { ContentManager } from "@/components/admin/ContentManager";
import { toDTOList, type ContentDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  let items: ContentDTO[] = [];

  if (isDbConfigured()) {
    try {
      await connectDB();
      const docs = await WebsiteContent.find().sort({ key: 1 }).lean();
      items = toDTOList<ContentDTO>(docs);
    } catch {
      items = [];
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Content"
        description="Manage the copy and structured content that powers the storefront."
      />
      <ContentManager items={items} />
    </div>
  );
}
