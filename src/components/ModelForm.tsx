"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Select from "@/components/ui/Select";
import { AlertIcon } from "@/components/icons";
import { useCatalogs, categoryPath } from "@/hooks/useCatalogs";
import { validateModel, type ModelFieldErrors } from "@/lib/modelValidation";
import {
  LIBRARY_KIND_LABELS,
  type LibraryKind,
  type Model,
  type ModelInput,
  type ModelVisibility,
} from "@/types/model";
import SourcesField from "@/components/SourcesField";
import { syncModelSources } from "@/lib/syncModelSources";
import type { Source } from "@/types/source";
import MarkdownEditor from "@/components/MarkdownEditor";
import { slugifyModelTitle } from "@/lib/modelSlug";
import FilePicker from "@/components/ui/FilePicker";
import { formatFileSize } from "@/lib/format";
import {
  MAX_TEMPLATE_FILE_NAME_LENGTH,
  MAX_TEMPLATE_FILE_SIZE,
  TEMPLATE_ACCEPTED_EXTENSIONS,
} from "@/constants/templateFiles";

type ModelFormProps = {
  model?: Model;
  initialSources?: Source[];
  initialLibraryKind?: LibraryKind;
};

function readText(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

function readOptional(formData: FormData, name: string) {
  const value = readText(formData, name);
  return value === "" ? null : value;
}

function focusField(name: string) {
  document.getElementById(name)?.focus();
}

const jsonRequest = {
  headers: { "Content-Type": "application/json" },
  credentials: "include" as const,
};

export default function ModelForm({ model, initialSources = [], initialLibraryKind = "modelo" }: ModelFormProps) {
  const [title, setTitle] = useState(model?.title ?? "");
  const [libraryKind, setLibraryKind] = useState<LibraryKind>(model?.libraryKind ?? initialLibraryKind);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(model?.categoryId ?? null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ModelFieldErrors>({});
  const [selectedSources, setSelectedSources] = useState<Source[]>(initialSources);
  const [templateFile, setTemplateFile] = useState<File | null>(null);
  const [templateError, setTemplateError] = useState<string | null>(null);
  const router = useRouter();
  const { catalogs, hasError: catalogsFailed } = useCatalogs();

  const categories = catalogs?.categories ?? [];
  const categoryOptions = categories
    .map((category) => ({ value: category.id, label: categoryPath(category, categories) }))
    .sort((a, b) => a.label.localeCompare(b.label));
  const selectedCategory = categories.find((category) => category.id === selectedCategoryId);
  const jurisdictionOptions = (catalogs?.jurisdictions ?? []).map((jurisdiction) => ({
    value: jurisdiction.id,
    label: jurisdiction.name,
  }));
  const currentVisibility = model?.visibility ?? "institution";
  const libraryKindOptions = Object.entries(LIBRARY_KIND_LABELS)
    .filter(([value]) => !model || (model.libraryKind === "tramite" ? value === "tramite" : value !== "tramite"))
    .map(([value, label]) => ({ value, label }));

  function handleTemplateSelect(file: File) {
    const extension = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
    const validationError = file.name.length > MAX_TEMPLATE_FILE_NAME_LENGTH
      ? "El nombre del archivo es demasiado largo."
      : file.size < 1 || file.size > MAX_TEMPLATE_FILE_SIZE
        ? `El archivo debe pesar hasta ${formatFileSize(MAX_TEMPLATE_FILE_SIZE)}.`
        : !TEMPLATE_ACCEPTED_EXTENSIONS.some((allowedExtension) => allowedExtension === extension)
          ? "Elegí un archivo DOCX, PDF o TXT."
          : null;

    setTemplateError(validationError);
    setTemplateFile(validationError ? null : file);
    if (!validationError) setError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const visibility = readText(formData, "visibility") as ModelVisibility;
    const data: ModelInput = {
      title: readText(formData, "title"),
      slug: slugifyModelTitle(readText(formData, "title")),
      summary: readText(formData, "summary"),
      purpose: readText(formData, "purpose"),
      contentMd: readText(formData, "contentMd"),
      libraryKind,
      whenToUse: readOptional(formData, "whenToUse"),
      limitations: readOptional(formData, "limitations"),
      requirements: readOptional(formData, "requirements"),
      documentation: readOptional(formData, "documentation"),
      categoryId: readOptional(formData, "categoryId"),
      jurisdictionId: readOptional(formData, "jurisdictionId"),
    };

    const errors = validateModel({
      ...data,
      contentMd: libraryKind === "tramite" ? model?.contentMd ?? "plantilla" : data.contentMd,
    });
    if (libraryKind === "tramite") delete errors.contentMd;
    const firstInvalidField = Object.keys(errors)[0];

    setFieldErrors(errors);

    if (firstInvalidField) {
      setError("Revisá los campos marcados en rojo.");
      focusField(firstInvalidField);
      return;
    }
    if (
      libraryKind === "tramite" &&
      !templateFile &&
      (!model || !model.templateFileName)
    ) {
      setTemplateError("Subí una plantilla para poder crear la base de trámite.");
      setError("Elegí un archivo de plantilla.");
      focusField("template-file");
      return;
    }
    if (templateError) {
      setError("Revisá el archivo de plantilla.");
      focusField("template-file");
      return;
    }

    setError(null);
    setIsSaving(true);

    try {
      let response: Response;
      const needsTemplateUpload = libraryKind === "tramite" && Boolean(templateFile);
      if (libraryKind === "tramite" && !model) {
        if (!templateFile) {
          setError("Elegí un archivo de plantilla.");
          return;
        }
        const multipart = new FormData();
        for (const [key, value] of Object.entries({ ...data, visibility })) {
          multipart.append(key, value ?? "");
        }
        multipart.append("templateFile", templateFile);
        response = await fetch("/api/v1/models/tramites", {
          method: "POST",
          credentials: "include",
          body: multipart,
        });
      } else if (model && needsTemplateUpload) {
        if (!templateFile) {
          setError("Elegí un archivo de plantilla.");
          return;
        }
        const multipart = new FormData();
        for (const [key, value] of Object.entries({ ...data, visibility })) {
          if (key === "contentMd") continue;
          multipart.append(key, value ?? "");
        }
        multipart.append("templateFile", templateFile);
        response = await fetch(`/api/v1/models/${model.id}/template`, {
          method: "PUT",
          credentials: "include",
          body: multipart,
        });
      } else {
        const payload = libraryKind === "tramite"
          ? Object.fromEntries(Object.entries(data).filter(([key]) => key !== "contentMd"))
          : data;
        response = await fetch(model ? `/api/v1/models/${model.id}` : "/api/v1/models", {
          ...jsonRequest,
          method: model ? "PATCH" : "POST",
          body: JSON.stringify(model ? payload : { ...payload, visibility }),
        });
      }

      if (!response.ok) {
        let responseMessage: string | null = null;
        try {
          const responseBody = await response.json();
          responseMessage = responseBody?.error?.message ?? null;
        } catch {
          responseMessage = null;
        }

        if (response.status === 409) {
          setFieldErrors({ slug: "Ya existe un trámite con ese título. Modificalo para generar otro slug." });
          setError("Revisá los campos marcados en rojo.");
          focusField("title");
        } else {
          setError(responseMessage ?? "No se pudo guardar el trámite. Intentá de nuevo.");
        }
        return;
      }

      if (model && !needsTemplateUpload && visibility !== model.visibility) {
        const visibilityResponse = await fetch(`/api/v1/models/${model.id}/visibility`, {
          ...jsonRequest,
          method: "PATCH",
          body: JSON.stringify({ visibility }),
        });

        if (!visibilityResponse.ok) {
          setError("Se guardaron los cambios, pero no se pudo cambiar la visibilidad.");
          return;
        }
      }

      const savedModel: Model = model
        ? {
            ...model,
            ...data,
            libraryKind,
            visibility,
            contentMd: libraryKind === "tramite" ? model.contentMd : data.contentMd,
            templateFileName: templateFile?.name ?? model.templateFileName,
          }
        : await response.json();
      const sourcesSaved = await syncModelSources(savedModel.id, selectedSources);

      if (!sourcesSaved) {
        setError("El trámite se guardó, pero no se pudieron actualizar todas las fuentes.");
        return;
      }

      router.push(savedModel.libraryKind === "modelo" ? "/biblioteca" : "/biblioteca/tramites");
    } catch {
      setError("No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col w-full">
      <Input
        label="Título"
        name="title"
        required
        defaultValue={model?.title}
        onChange={(event) => setTitle(event.target.value)}
        error={fieldErrors.title}
      />
      <Input label="Slug automático" name="slug" value={slugifyModelTitle(title)} readOnly error={fieldErrors.slug} />
      <p className="-mt-2 mb-2 w-full text-center text-sm text-slate-500">
        Se genera a partir del título; no hace falta escribirlo.
      </p>
      <Textarea label="Resumen" name="summary" rows={2} required defaultValue={model?.summary} error={fieldErrors.summary} />
      <Textarea label="Propósito" name="purpose" rows={2} required defaultValue={model?.purpose} error={fieldErrors.purpose} />
      {libraryKind === "tramite" ? (
        <div className="my-3 w-full">
          <p className="mb-2 text-center text-sm text-slate-600">
            Usá marcadores en mayúsculas, por ejemplo {"{{NOMBRE_CLIENTE}}"} o {"{{PRECIO}}"}.
            Se aceptan DOCX, PDF con texto seleccionable y TXT.
          </p>
          {model?.templateFileName && (
            <p className="mb-2 text-center text-sm text-slate-600">
              Plantilla actual:{" "}
              <a className="font-medium text-accent underline" href={`/api/v1/models/${model.id}/template`}>
                {model.templateFileName}
              </a>
            </p>
          )}
          <FilePicker
            id="template-file"
            label={templateFile ? "Elegir otra plantilla" : model?.templateFileName ? "Reemplazar plantilla" : "Elegir plantilla"}
            hint="DOCX, PDF o TXT · máximo 10 MB"
            accept={TEMPLATE_ACCEPTED_EXTENSIONS}
            error={templateError}
            onSelect={handleTemplateSelect}
          />
          {templateFile && (
            <p className="mt-2 text-center text-sm text-slate-600">
              {templateFile.name} · {formatFileSize(templateFile.size)}
            </p>
          )}
        </div>
      ) : (
        <MarkdownEditor label="Contenido" name="contentMd" required defaultValue={model?.contentMd} error={fieldErrors.contentMd} />
      )}
      <Textarea label="Cuándo usarlo" name="whenToUse" rows={2} defaultValue={model?.whenToUse ?? undefined} />
      <Textarea label="Limitaciones" name="limitations" rows={2} defaultValue={model?.limitations ?? undefined} />
      <Textarea label="Requisitos" name="requirements" rows={2} defaultValue={model?.requirements ?? undefined} />
      <Textarea label="Documentación complementaria" name="documentation" rows={2} defaultValue={model?.documentation ?? undefined} />
      <p className="-mt-2 mb-2 w-full text-center text-sm text-slate-500">
        Texto libre o instrucciones adicionales; no crea una fuente del catálogo.
      </p>

      <Select
        label="Tipo de contenido"
        name="libraryKind"
        options={libraryKindOptions}
        defaultValue={libraryKind}
        onChange={(event) => {
          const nextKind = event.target.value as LibraryKind;
          setLibraryKind(nextKind);
          if (nextKind !== "tramite") {
            setTemplateFile(null);
            setTemplateError(null);
            setError(null);
          }
        }}
      />

      <Select
        key={catalogs ? "category-ready" : "category-loading"}
        label="Categoría"
        name="categoryId"
        placeholder={catalogs ? "Sin categoría" : "Cargando..."}
        options={categoryOptions}
        disabled={!catalogs}
        defaultValue={model?.categoryId ?? undefined}
        onChange={(event) => setSelectedCategoryId(event.target.value || null)}
      />
      <Select
        key={catalogs ? "jurisdiction-ready" : "jurisdiction-loading"}
        label="Jurisdicción"
        name="jurisdictionId"
        placeholder={catalogs ? "Sin jurisdicción" : "Cargando..."}
        options={jurisdictionOptions}
        disabled={!catalogs}
        defaultValue={model?.jurisdictionId ?? undefined}
      />
      {catalogsFailed && (
        <p className="text-center text-sm text-red-700">No se pudieron cargar las categorías y jurisdicciones.</p>
      )}

      <fieldset className="my-3 flex flex-col items-center gap-2">
        <legend className="mb-2 w-full text-center text-lg font-bold">Visibilidad</legend>
        <label className="flex items-center gap-2">
          <input type="radio" name="visibility" value="institution" defaultChecked={currentVisibility === "institution"} className="size-4 accent-accent" />
          Todo el estudio
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" name="visibility" value="private" defaultChecked={currentVisibility === "private"} className="size-4 accent-accent" />
          Solo yo
        </label>
      </fieldset>

      <SourcesField
        categoryId={selectedCategoryId}
        categoryName={selectedCategory ? categoryPath(selectedCategory, categories) : null}
        selected={selectedSources}
        onChange={setSelectedSources}
      />

      {error && (
        <div role="alert" className="mb-3 flex items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          <AlertIcon className="size-5 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <Button type="submit" disabled={isSaving}>
        {isSaving ? "Guardando..." : model ? "Guardar cambios" : "Crear modelo"}
      </Button>
    </form>
  );
}