import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Footer,
  Header,
  HeadingLevel,
  LevelFormat,
  Packer,
  Paragraph,
  TextRun,
  type ParagraphChild,
} from "docx";
import { remark } from "remark";
import type { Content, List, PhrasingContent } from "mdast";
import { MODEL_STATUS_LABELS, type Model } from "@/types/model";
import type { Source } from "@/types/source";

type ExportModel = Pick<Model, "title" | "contentMd" | "status"> & {
  categoryName: string | null;
  jurisdictionName: string | null;
  sources: Pick<Source, "title" | "issuer" | "url">[];
};

type InlineStyle = {
  bold?: boolean;
  italics?: boolean;
  strike?: boolean;
  code?: boolean;
  link?: boolean;
};

const ORDERED_LIST_REFERENCE = "lexora-ordered-list";
const LIST_DEPTH = 8;

function renderInline(nodes: PhrasingContent[], style: InlineStyle = {}): ParagraphChild[] {
  return nodes.flatMap<ParagraphChild>((node): ParagraphChild[] => {
    if (node.type === "text") {
      return [
        new TextRun({
          text: node.value,
          bold: style.bold,
          italics: style.italics,
          strike: style.strike,
          font: style.code ? "Courier New" : undefined,
          color: style.link ? "0563C1" : undefined,
          underline: style.link ? {} : undefined,
        }),
      ];
    }

    if (node.type === "strong") {
      return renderInline(node.children, { ...style, bold: true });
    }

    if (node.type === "emphasis") {
      return renderInline(node.children, { ...style, italics: true });
    }

    if (node.type === "delete") {
      return renderInline(node.children, { ...style, strike: true });
    }

    if (node.type === "inlineCode") {
      return [new TextRun({ text: node.value, font: "Courier New", color: "334155" })];
    }

    if (node.type === "break") {
      return [new TextRun({ text: "", break: 1 })];
    }

    if (node.type === "link") {
      const children = renderInline(node.children, { ...style, link: true });
      return [
        new ExternalHyperlink({
          link: node.url,
          children: [
            ...children,
            ...(node.url ? [new TextRun({ text: ` (${node.url})`, color: "0563C1", underline: {} })] : []),
          ],
        }),
      ];
    }

    if (node.type === "image") {
      return node.alt ? [new TextRun({ text: `[Imagen: ${node.alt}]` })] : [];
    }

    if (node.type === "html") {
      return [new TextRun({ text: node.value })];
    }

    return [];
  });
}

function renderList(list: List, depth = 0): Paragraph[] {
  const level = Math.min(depth, LIST_DEPTH - 1);
  const paragraphs: Paragraph[] = [];

  list.children.forEach((item) => {
    for (const child of item.children) {
      if (child.type === "paragraph") {
        paragraphs.push(
          new Paragraph({
            children: renderInline(child.children),
            ...(list.ordered
              ? { numbering: { reference: ORDERED_LIST_REFERENCE, level } }
              : { bullet: { level } }),
            spacing: { after: 100 },
          }),
        );
      } else if (child.type === "list") {
        paragraphs.push(...renderList(child, depth + 1));
      } else {
        paragraphs.push(...renderBlocks([child]));
      }
    }
  });

  return paragraphs;
}

function renderBlocks(nodes: Content[]): Paragraph[] {
  return nodes.flatMap((node) => {
    if (node.type === "paragraph") {
      return [new Paragraph({ children: renderInline(node.children), spacing: { after: 160 } })];
    }

    if (node.type === "heading") {
      const heading = [
        HeadingLevel.HEADING_1,
        HeadingLevel.HEADING_2,
        HeadingLevel.HEADING_3,
        HeadingLevel.HEADING_4,
        HeadingLevel.HEADING_5,
        HeadingLevel.HEADING_6,
      ][node.depth - 1] ?? HeadingLevel.HEADING_6;

      return [
        new Paragraph({
          children: renderInline(node.children),
          heading,
          spacing: { before: 240, after: 120 },
        }),
      ];
    }

    if (node.type === "list") {
      return renderList(node);
    }

    if (node.type === "blockquote") {
      return node.children.flatMap((child) => {
        if (child.type === "paragraph") {
          return [
            new Paragraph({
              children: renderInline(child.children),
              indent: { left: 360 },
              spacing: { after: 120 },
            }),
          ];
        }

        return renderBlocks([child]);
      });
    }

    if (node.type === "code") {
      return [
        new Paragraph({
          children: [new TextRun({ text: node.value, font: "Courier New", size: 20 })],
          indent: { left: 240 },
          spacing: { after: 160 },
        }),
      ];
    }

    if (node.type === "thematicBreak") {
      return [
        new Paragraph({
          border: {
            bottom: {
              color: "CBD5E1",
              space: 1,
              size: 6,
              style: BorderStyle.SINGLE,
            },
          },
          spacing: { after: 160 },
        }),
      ];
    }

    if (node.type === "html") {
      return [new Paragraph({ text: node.value })];
    }

    return [];
  });
}

function markdownParagraphs(markdown: string): Paragraph[] {
  const root = remark().parse(markdown);
  return renderBlocks(root.children);
}

function provenanceParagraphs(model: ExportModel): Paragraph[] {
  const paragraphs = [
    new Paragraph({
      text: "Procedencia",
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 240, after: 120 },
    }),
  ];

  const metadata = [
    model.categoryName && `Categoría: ${model.categoryName}`,
    model.jurisdictionName && `Jurisdicción: ${model.jurisdictionName}`,
  ].filter((value): value is string => Boolean(value));

  for (const value of metadata) {
    paragraphs.push(new Paragraph({ text: value, spacing: { after: 80 } }));
  }

  if (model.sources.length === 0) {
    paragraphs.push(new Paragraph({ text: "No se registraron fuentes asociadas." }));
    return paragraphs;
  }

  paragraphs.push(new Paragraph({ text: "Fuentes asociadas:", spacing: { before: 80, after: 80 } }));

  for (const source of model.sources) {
    const details = [source.issuer, source.url].filter((value): value is string => Boolean(value));
    const children = [
      new TextRun({ text: source.title, bold: true }),
      ...(details.length > 0 ? [new TextRun({ text: ` — ${details.join(" · ")}` })] : []),
    ];

    paragraphs.push(new Paragraph({ children, bullet: { level: 0 }, spacing: { after: 80 } }));
  }

  return paragraphs;
}

export function modelDocxFilename(title: string): string {
  const cleanTitle = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/g, "");

  return `${cleanTitle || "modelo"}.docx`;
}

export async function generateModelDocx(model: ExportModel): Promise<Buffer> {
  const statusLabel = MODEL_STATUS_LABELS[model.status];
  const document = new Document({
    creator: "Lexora",
    title: model.title,
    numbering: {
      config: [
        {
          reference: ORDERED_LIST_REFERENCE,
          levels: Array.from({ length: LIST_DEPTH }, (_, level) => ({
            level,
            format: LevelFormat.DECIMAL,
            text: `%${level + 1}.`,
            alignment: AlignmentType.LEFT,
            style: {
              paragraph: {
                indent: { left: 720 * (level + 1), hanging: 260 },
              },
            },
          })),
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: model.title, bold: true, size: 22 }),
                  new TextRun({ text: " · LEXORA", color: "64748B", size: 18 }),
                ],
                border: {
                  bottom: {
                    color: "CBD5E1",
                    space: 5,
                    size: 4,
                    style: BorderStyle.SINGLE,
                  },
                },
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: `Aviso: verificar vigencia en las fuentes oficiales. Estado de revisión: ${statusLabel}.`,
                    size: 16,
                    color: "64748B",
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          new Paragraph({ text: model.title, heading: HeadingLevel.TITLE, spacing: { after: 240 } }),
          ...provenanceParagraphs(model),
          ...markdownParagraphs(model.contentMd),
        ],
      },
    ],
  });

  return Packer.toBuffer(document);
}
