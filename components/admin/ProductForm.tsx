"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { formatPrice } from "@/lib/format";
import {
  categories,
  productIcons,
  productScenes,
  sizeOptions,
  type Category,
  type Product,
  type ProductIcon,
  type ProductScene,
} from "@/lib/productTypes";
import {
  centsToDollars,
  dollarsToCents,
  slugify,
  validateProductInput,
  type ProductErrors,
  type ProductField,
} from "@/lib/productValidation";
import { ProductArt } from "../ProductArt";
import { DeleteProductButton } from "./DeleteProductButton";

type FormState = {
  name: string;
  slug: string;
  price: string;
  compareAtPrice: string;
  category: Category | "";
  description: string;
  details: string;
  sizes: string[];
  badge: string;
  featured: boolean;
  bg: string;
  accent: string;
  icon: ProductIcon;
  scene: ProductScene;
  image: string;
};

const SCENE_LABELS: Record<ProductScene, string> = {
  sunset: "Miami sunset",
  night: "Night skyline",
  beach: "Beach",
  havana: "La Habana",
};

const ICON_LABELS: Record<ProductIcon, string> = {
  tee: "T-shirt",
  hoodie: "Hoodie",
  tank: "Tank top",
  cap: "Cap",
  lanyard: "Lanyard",
  band: "Wristband",
  ring: "Ring",
  pin: "Pin",
  photo: "Photo",
  poster: "Poster",
};

function toState(p?: Product): FormState {
  return {
    name: p?.name ?? "",
    slug: p?.slug ?? "",
    price: centsToDollars(p?.price),
    compareAtPrice: centsToDollars(p?.compareAtPrice),
    category: p?.category ?? "",
    description: p?.description ?? "",
    details: p?.details?.join("\n") ?? "",
    sizes: p?.sizes ?? [],
    badge: p?.badge ?? "",
    featured: p?.featured ?? false,
    bg: p?.colors.bg ?? "#1B0B2E",
    accent: p?.colors.accent ?? "#FFC94A",
    icon: p?.colors.icon ?? "tee",
    scene: p?.colors.scene ?? "sunset",
    image: p?.image ?? "",
  };
}

function toPayload(s: FormState) {
  return {
    name: s.name,
    slug: s.slug,
    price: dollarsToCents(s.price),
    compareAtPrice: s.compareAtPrice.trim() ? dollarsToCents(s.compareAtPrice) : null,
    category: s.category,
    description: s.description,
    details: s.details.split("\n"),
    sizes: s.sizes,
    badge: s.badge,
    featured: s.featured,
    colors: { bg: s.bg, accent: s.accent, icon: s.icon, scene: s.scene },
    image: s.image || undefined,
  };
}

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const isEdit = !!product;
  const [state, setState] = useState<FormState>(() => toState(product));
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [errors, setErrors] = useState<ProductErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setState((s) => ({ ...s, [key]: value }));
  }

  function clearError(field: ProductField) {
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function onText(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    if (name === "name") {
      setState((s) => ({ ...s, name: value, slug: slugTouched ? s.slug : slugify(value) }));
      clearError("name");
      if (!slugTouched) clearError("slug");
      return;
    }
    if (name === "slug") setSlugTouched(true);
    set(name as keyof FormState, value as never);
    clearError((["bg", "accent", "icon", "scene"].includes(name) ? "colors" : name) as ProductField);
  }

  function toggleSize(size: string) {
    setState((s) => ({
      ...s,
      sizes: s.sizes.includes(size) ? s.sizes.filter((x) => x !== size) : [...s.sizes, size],
    }));
    clearError("sizes");
  }

  async function onUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("slug", state.slug || state.name);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { path?: string; error?: string };
      if (!res.ok || !data.path) throw new Error(data.error ?? "Upload failed.");
      set("image", data.path);
      clearError("image");
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const payload = toPayload(state);

    const local = validateProductInput(payload);
    if (!local.ok) {
      setErrors(local.errors);
      focusFirstError(local.errors);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(isEdit ? `/api/admin/products/${encodeURIComponent(product.id)}` : "/api/admin/products", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; errors?: ProductErrors };
      if (!res.ok) {
        if (data.errors) {
          setErrors(data.errors);
          focusFirstError(data.errors);
        }
        setFormError(data.error ?? "Couldn't save the product.");
        setSaving(false);
        return;
      }
      router.push(`/admin/products?saved=${encodeURIComponent(state.name.trim())}`);
      router.refresh();
    } catch {
      setFormError("Couldn't reach the server. Is `npm run dev` still running?");
      setSaving(false);
    }
  }

  const previewPrice = dollarsToCents(state.price);
  const previewCompare = dollarsToCents(state.compareAtPrice);

  const field = (name: ProductField) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `err-${name}` : undefined,
  });

  return (
    <form className="admin-form" onSubmit={onSubmit} noValidate>
      <div className="admin-form__fields">
        <fieldset className="admin-fieldset">
          <legend>Basics</legend>
          <Field label="Name" htmlFor="name" error={errors.name} name="name">
            <input id="name" name="name" className="input" value={state.name} onChange={onText} {...field("name")} />
          </Field>
          <Field
            label="URL"
            htmlFor="slug"
            error={errors.slug}
            name="slug"
            hint={`Product page: /store/${state.slug || "…"}`}
          >
            <input
              id="slug"
              name="slug"
              className="input"
              value={state.slug}
              onChange={onText}
              autoCapitalize="none"
              spellCheck={false}
              {...field("slug")}
            />
          </Field>
          <Field label="Category" htmlFor="category" error={errors.category} name="category">
            <select id="category" name="category" className="select" value={state.category} onChange={onText} {...field("category")}>
              <option value="" disabled>
                Choose…
              </option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Description" htmlFor="description" error={errors.description} name="description">
            <textarea
              id="description"
              name="description"
              className="textarea"
              value={state.description}
              onChange={onText}
              {...field("description")}
            />
          </Field>
          <Field
            label="Details (optional)"
            htmlFor="details"
            error={errors.details}
            name="details"
            hint="One per line, e.g. “100% cotton”. Shown as a bullet list."
          >
            <textarea
              id="details"
              name="details"
              className="textarea admin-textarea--short"
              value={state.details}
              onChange={onText}
              {...field("details")}
            />
          </Field>
        </fieldset>

        <fieldset className="admin-fieldset">
          <legend>Price</legend>
          <div className="form__row">
            <Field label="Price (USD)" htmlFor="price" error={errors.price} name="price">
              <input
                id="price"
                name="price"
                className="input"
                inputMode="decimal"
                placeholder="32.00"
                value={state.price}
                onChange={onText}
                {...field("price")}
              />
            </Field>
            <Field
              label="Original price (optional)"
              htmlFor="compareAtPrice"
              error={errors.compareAtPrice}
              name="compareAtPrice"
              hint="For sales: shown struck through."
            >
              <input
                id="compareAtPrice"
                name="compareAtPrice"
                className="input"
                inputMode="decimal"
                placeholder="40.00"
                value={state.compareAtPrice}
                onChange={onText}
                {...field("compareAtPrice")}
              />
            </Field>
          </div>
        </fieldset>

        <fieldset className="admin-fieldset">
          <legend>Options</legend>
          <div className="field">
            <span className="admin-label" id="sizes-label">
              Sizes (optional)
            </span>
            <p className="admin-hint">Leave all unchecked for items without sizes, like caps or photos.</p>
            <div className="size-options" role="group" aria-labelledby="sizes-label">
              {sizeOptions.map((s) => (
                <label key={s} className="size-option">
                  <input type="checkbox" checked={state.sizes.includes(s)} onChange={() => toggleSize(s)} />
                  <span>{s}</span>
                </label>
              ))}
            </div>
            {errors.sizes && <FieldError name="sizes" message={errors.sizes} />}
          </div>
          <div className="form__row">
            <Field label="Badge (optional)" htmlFor="badge" error={errors.badge} name="badge" hint="e.g. New, Sale, Limited, Signed">
              <input id="badge" name="badge" className="input" value={state.badge} onChange={onText} {...field("badge")} />
            </Field>
            <div className="field admin-check">
              <label>
                <input type="checkbox" checked={state.featured} onChange={(e) => set("featured", e.target.checked)} />
                Feature on the home page
              </label>
            </div>
          </div>
        </fieldset>

        <fieldset className="admin-fieldset">
          <legend>Photo</legend>
          <p className="admin-hint">
            Square images look best (e.g. 1200×1200). JPG, PNG, WebP or AVIF, up to 5 MB. Without a photo, the store
            shows the illustration below.
          </p>
          <div className="btn-row">
            <label className={`btn btn--teal btn--sm admin-upload ${uploading ? "is-busy" : ""}`}>
              {uploading ? "Uploading…" : state.image ? "Replace photo" : "Upload photo"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={onUpload}
                disabled={uploading}
                className="visually-hidden"
              />
            </label>
            {state.image && (
              <button type="button" className="btn btn--sand btn--sm" onClick={() => set("image", "")}>
                Remove photo
              </button>
            )}
          </div>
          <div role="status" aria-live="polite">
            {uploadError && <p className="field-error">{uploadError}</p>}
          </div>
          {errors.image && <FieldError name="image" message={errors.image} />}

          <div className="form__row">
            <Field label="Illustration scene" htmlFor="scene" name="colors">
              <select id="scene" name="scene" className="select" value={state.scene} onChange={onText}>
                {productScenes.map((s) => (
                  <option key={s} value={s}>
                    {SCENE_LABELS[s]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Item shape" htmlFor="icon" name="colors">
              <select id="icon" name="icon" className="select" value={state.icon} onChange={onText}>
                {productIcons.map((i) => (
                  <option key={i} value={i}>
                    {ICON_LABELS[i]}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="form__row">
            <div className="admin-colors">
              <label className="admin-color">
                <input type="color" name="accent" value={state.accent} onChange={onText} />
                <span>Item color</span>
              </label>
              <label className="admin-color">
                <input type="color" name="bg" value={state.bg} onChange={onText} />
                <span>Print color</span>
              </label>
            </div>
          </div>
          {errors.colors && <FieldError name="colors" message={errors.colors} />}
        </fieldset>
      </div>

      <aside className="admin-form__side" aria-label="Preview and save">
        <span className="admin-label">Preview</span>
        <div className="product-card admin-preview">
          {state.badge.trim() && (
            <span className={`badge ${state.badge.trim() === "Signed" ? "badge--gold" : ""}`}>{state.badge.trim()}</span>
          )}
          <ProductArt
            product={{
              name: state.name || "New product",
              colors: { bg: state.bg, accent: state.accent, icon: state.icon, scene: state.scene },
              image: state.image || undefined,
            }}
            sizes="320px"
          />
          <div className="product-card__body">
            <span className="product-card__cat">{state.category || "Category"}</span>
            <span className="product-card__name">{state.name || "Product name"}</span>
            <span className="price">
              {Number.isNaN(previewPrice) ? "$0.00" : formatPrice(previewPrice)}
              {!Number.isNaN(previewCompare) && !Number.isNaN(previewPrice) && previewCompare > previewPrice && (
                <s>{formatPrice(previewCompare)}</s>
              )}
            </span>
          </div>
        </div>

        <div className="admin-actions">
          <button type="submit" className="btn btn--pink btn--block" disabled={saving || uploading}>
            {saving ? "Saving…" : isEdit ? "Save changes" : "Add product"}
          </button>
          <div role="alert">{formError && <p className="notice notice--error">{formError}</p>}</div>
          <Link href="/admin/products" className="btn btn--sand btn--block">
            Cancel
          </Link>
          {isEdit && (
            <>
              <Link href={`/store/${product.slug}`} className="link-arrow" target="_blank">
                View in store <span aria-hidden="true">↗</span>
              </Link>
              <DeleteProductButton id={product.id} name={product.name} label="Delete product" />
            </>
          )}
        </div>
      </aside>
    </form>
  );
}

function focusFirstError(errors: ProductErrors) {
  const order: [ProductField, string][] = [
    ["name", "name"],
    ["slug", "slug"],
    ["category", "category"],
    ["description", "description"],
    ["details", "details"],
    ["price", "price"],
    ["compareAtPrice", "compareAtPrice"],
    ["badge", "badge"],
    ["colors", "scene"],
  ];
  const first = order.find(([f]) => errors[f]);
  if (first) document.getElementById(first[1])?.focus();
}

function FieldError({ name, message }: { name: ProductField; message: string }) {
  return (
    <p id={`err-${name}`} className="field-error">
      {message}
    </p>
  );
}

function Field({
  label,
  htmlFor,
  error,
  name,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  name: ProductField;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {hint && <p className="admin-hint">{hint}</p>}
      {error && <FieldError name={name} message={error} />}
    </div>
  );
}
