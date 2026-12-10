import { storedFiles } from "@/mocks/storage";

type Context = {
  params: Promise<{ documentId: string }>;
};

export async function PUT(request: Request, { params }: Context) {
  const { documentId } = await params;
  const expires = new URL(request.url).searchParams.get("expires");

  if (!expires || new Date(expires) < new Date()) {
    return new Response("URL expired", { status: 403 });
  }

  storedFiles.set(documentId, await request.arrayBuffer());

  return new Response(null, { status: 200 });
}