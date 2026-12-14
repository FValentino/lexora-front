import { documents } from "@/mocks/documents";
import { createSamplePdf } from "@/mocks/samplePdf";
import { storedFiles } from "@/mocks/storage";

type Context = {
  params: Promise<{ documentId: string }>;
};

function isExpired(request: Request) {
  const expires = new URL(request.url).searchParams.get("expires");
  return !expires || new Date(expires) < new Date();
}

export async function PUT(request: Request, { params }: Context) {
  const { documentId } = await params;

  if (isExpired(request)) {
    return new Response("URL expired", { status: 403 });
  }

  storedFiles.set(documentId, await request.arrayBuffer());

  return new Response(null, { status: 200 });
}

export async function GET(request: Request, { params }: Context) {
  const { documentId } = await params;
  const document = documents.find((candidate) => candidate.id === documentId);

  if (isExpired(request)) {
    return new Response("URL expired", { status: 403 });
  }

  if (!document) {
    return new Response("Not found", { status: 404 });
  }

  const file = storedFiles.get(documentId) ?? createSamplePdf(document.fileName);

  return new Response(file, {
    headers: {
      "Content-Type": document.contentType,
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(document.fileName)}`,
    },
  });
}
