"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, type FormEvent } from "react";
import { ArrowUpRightIcon, CheckIcon, PlusIcon, TrashIcon } from "@/components/ui/Icons";
import { departments } from "@/data/departments";
import type { DepartmentId, Product } from "@/types/commerce";

const MAX_IMAGES = 8;

interface ImageRow {
  src: string;
  alt: string;
}

interface FormValues {
  name: string;
  department: DepartmentId;
  category: string;
  price: string;
  shortDescription: string;
  description: string;
  features: string;
  badge: string;
  tags: string;
  featured: boolean;
  published: boolean;
  images: ImageRow[];
}

function initialValues(product?: Product): FormValues {
  if (!product) {
    return {
      name: "",
      department: "pet",
      category: "",
      price: "",
      shortDescription: "",
      description: "",
      features: "",
      badge: "",
      tags: "",
      featured: false,
      published: false,
      images: [{ src: "", alt: "" }],
    };
  }
  return {
    name: product.name,
    department: product.department,
    category: product.category,
    price: String(product.price),
    shortDescription: product.shortDescription,
    description: product.description,
    features: product.features.join("\n"),
    badge: product.badge ?? "",
    tags: product.tags.join(", "),
    featured: product.featured,
    published: product.published,
    images: product.images.length > 0 ? product.images.map((image) => ({ src: image.src, alt: image.alt })) : [{ src: "", alt: "" }],
  };
}

interface ProductFormProps {
  /** Present when editing an existing product; omitted when creating. */
  product?: Product;
  /** Existing category labels offered as suggestions. */
  categoryOptions: string[];
}

/**
 * Admin create / edit form. Validation is enforced on the server
 * (`/api/admin/products`), which returns per-field errors shown inline here.
 */
export function ProductForm({ product, categoryOptions }: ProductFormProps) {
  const router = useRouter();
  const isEdit = Boolean(product);
  const [values, setValues] = useState<FormValues>(() => initialValues(product));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);
  const categoryListId = useId();
  const ids = {
    name: useId(),
    department: useId(),
    category: useId(),
    price: useId(),
    badge: useId(),
    shortDescription: useId(),
    description: useId(),
    features: useId(),
    tags: useId(),
    images: useId(),
  };

  function clearError(key: string) {
    setErrors((previous) => {
      if (!(key in previous)) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }

  function setField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((previous) => ({ ...previous, [key]: value }));
    clearError(key as string);
  }

  function updateImage(index: number, patch: Partial<ImageRow>) {
    setValues((previous) => ({
      ...previous,
      images: previous.images.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)),
    }));
    clearError("images");
  }

  function addImage() {
    setValues((previous) =>
      previous.images.length >= MAX_IMAGES
        ? previous
        : { ...previous, images: [...previous.images, { src: "", alt: "" }] },
    );
  }

  function removeImage(index: number) {
    setValues((previous) =>
      previous.images.length <= 1 ? previous : { ...previous, images: previous.images.filter((_, rowIndex) => rowIndex !== index) },
    );
    clearError("images");
  }

  function fail(nextErrors: Record<string, string>, nextMessage: string) {
    setErrors(nextErrors);
    setMessage(nextMessage);
    requestAnimationFrame(() => bannerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    // Quick client-side checks mirror the server rules for instant feedback;
    // the API re-validates everything.
    const nextErrors: Record<string, string> = {};
    if (values.name.trim().length < 2) nextErrors.name = "Enter a product name (at least 2 characters).";
    if (values.category.trim().length < 2) nextErrors.category = "Enter a category, e.g. Car & Travel.";
    const priceNumber = Number(values.price);
    if (values.price.trim() === "" || !Number.isFinite(priceNumber)) {
      nextErrors.price = "Enter a price in USD.";
    } else if (priceNumber < 0) {
      nextErrors.price = "Price cannot be negative.";
    } else if (priceNumber > 100000) {
      nextErrors.price = "Price looks too high — check the amount.";
    }
    if (values.shortDescription.trim().length < 10) {
      nextErrors.shortDescription = "Write a short description (at least 10 characters).";
    }
    if (values.published && values.images.filter((image) => image.src.trim() !== "").length === 0) {
      nextErrors.images = "Add at least one image before publishing, or save the product as a draft.";
    }
    if (Object.keys(nextErrors).length > 0) {
      fail(nextErrors, "Please fix the highlighted fields.");
      return;
    }

    const payload = {
      name: values.name.trim(),
      department: values.department,
      category: values.category.trim(),
      price: priceNumber,
      shortDescription: values.shortDescription.trim(),
      description: values.description.trim(),
      features: values.features
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      badge: values.badge.trim(),
      tags: values.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      featured: values.featured,
      published: values.published,
      images: values.images
        .map((image) => ({ src: image.src.trim(), alt: image.alt.trim() }))
        .filter((image) => image.src !== ""),
    };

    setSubmitting(true);
    setMessage("");
    setErrors({});
    try {
      const response = await fetch(
        isEdit && product ? `/api/admin/products/${encodeURIComponent(product.id)}` : "/api/admin/products",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        errors?: Record<string, string>;
        product?: Product;
      };

      if (response.status === 401) {
        router.replace("/admin/login");
        router.refresh();
        return;
      }
      if (response.ok && data.ok) {
        const id = data.product?.id ?? product?.id;
        if (id) {
          router.push(`/admin/products/${encodeURIComponent(id)}/edit?saved=1`);
          router.refresh();
          return;
        }
        router.push("/admin");
        router.refresh();
        return;
      }
      if (data.errors && Object.keys(data.errors).length > 0) {
        fail(data.errors, data.message || "Please fix the highlighted fields.");
      } else {
        setMessage(data.message || "We couldn't save this product. Please try again.");
        requestAnimationFrame(() => bannerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
      }
    } catch {
      setMessage("We couldn't reach the server. Check your connection and try again.");
      requestAnimationFrame(() => bannerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
    }
    setSubmitting(false);
  }

  function FieldError({ name }: { name: string }) {
    if (!errors[name]) return null;
    return (
      <p className="field__error" role="alert">
        {errors[name]}
      </p>
    );
  }

  function invalid(name: string) {
    return errors[name] ? "is-invalid" : "";
  }

  return (
    <form className="admin-form admin-form--product" onSubmit={onSubmit} noValidate>
      {message ? (
        <div ref={bannerRef} className="form-msg form-msg--error admin-form__banner" role="alert">
          {message}
        </div>
      ) : null}

      <div className="admin-form-layout">
        <div className="admin-form-main">
          {/* ------------------------------ Basics ------------------------------ */}
          <section className="admin-card" aria-labelledby="admin-basics-title">
            <h2 id="admin-basics-title" className="admin-card__title">
              The basics
            </h2>

            <div className="field">
              <label htmlFor={ids.name} className="field__label">
                Product name <span aria-hidden="true">*</span>
              </label>
              <input
                id={ids.name}
                type="text"
                className={`input ${invalid("name")}`}
                value={values.name}
                onChange={(event) => setField("name", event.target.value)}
                placeholder="e.g. Waterproof Dog Car Seat Cover"
                maxLength={120}
                aria-invalid={errors.name ? true : undefined}
                required
              />
              <FieldError name="name" />
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor={ids.department} className="field__label">
                  Department <span aria-hidden="true">*</span>
                </label>
                <select
                  id={ids.department}
                  className={`input admin-select ${invalid("department")}`}
                  value={values.department}
                  onChange={(event) => setField("department", event.target.value as DepartmentId)}
                  aria-invalid={errors.department ? true : undefined}
                >
                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </select>
                <FieldError name="department" />
              </div>

              <div className="field">
                <label htmlFor={ids.category} className="field__label">
                  Category <span aria-hidden="true">*</span>
                </label>
                <input
                  id={ids.category}
                  type="text"
                  list={categoryListId}
                  className={`input ${invalid("category")}`}
                  value={values.category}
                  onChange={(event) => setField("category", event.target.value)}
                  placeholder="e.g. Car & Travel"
                  maxLength={60}
                  aria-invalid={errors.category ? true : undefined}
                  required
                />
                <datalist id={categoryListId}>
                  {categoryOptions.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
                <FieldError name="category" />
              </div>
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor={ids.price} className="field__label">
                  Price (USD) <span aria-hidden="true">*</span>
                </label>
                <input
                  id={ids.price}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="100000"
                  step="0.01"
                  className={`input ${invalid("price")}`}
                  value={values.price}
                  onChange={(event) => setField("price", event.target.value)}
                  placeholder="0.00"
                  aria-invalid={errors.price ? true : undefined}
                  required
                />
                {errors.price ? (
                  <FieldError name="price" />
                ) : (
                  <p className="field__hint">
                    Shown on the storefront and charged at checkout. Listed prices are re-checked server-side when an
                    order is placed.
                  </p>
                )}
              </div>

              <div className="field">
                <label htmlFor={ids.badge} className="field__label">
                  Card badge <span className="field__optional">(optional)</span>
                </label>
                <input
                  id={ids.badge}
                  type="text"
                  className={`input ${invalid("badge")}`}
                  value={values.badge}
                  onChange={(event) => setField("badge", event.target.value)}
                  placeholder="e.g. Travel Edit"
                  maxLength={40}
                  aria-invalid={errors.badge ? true : undefined}
                />
                {errors.badge ? (
                  <FieldError name="badge" />
                ) : (
                  <p className="field__hint">A small label on the product photo. Leave blank for none.</p>
                )}
              </div>
            </div>
          </section>

          {/* ------------------------------ Story ------------------------------- */}
          <section className="admin-card" aria-labelledby="admin-story-title">
            <h2 id="admin-story-title" className="admin-card__title">
              The story
            </h2>

            <div className="field">
              <label htmlFor={ids.shortDescription} className="field__label">
                Short description <span aria-hidden="true">*</span>
              </label>
              <textarea
                id={ids.shortDescription}
                className={`input textarea admin-textarea--short ${invalid("shortDescription")}`}
                value={values.shortDescription}
                onChange={(event) => setField("shortDescription", event.target.value)}
                placeholder="One or two sentences shown under the price and on cards."
                rows={3}
                maxLength={500}
                aria-invalid={errors.shortDescription ? true : undefined}
                required
              />
              {errors.shortDescription ? (
                <FieldError name="shortDescription" />
              ) : (
                <p className="field__hint">{values.shortDescription.trim().length} / 500 characters — shown beside the price.</p>
              )}
            </div>

            <div className="field">
              <label htmlFor={ids.description} className="field__label">
                Full description <span className="field__optional">(optional)</span>
              </label>
              <textarea
                id={ids.description}
                className={`input textarea ${invalid("description")}`}
                value={values.description}
                onChange={(event) => setField("description", event.target.value)}
                placeholder="The longer story, shown under “The details” on the product page. Leave blank to reuse the short description."
                rows={8}
                maxLength={6000}
                aria-invalid={errors.description ? true : undefined}
              />
              {errors.description ? (
                <FieldError name="description" />
              ) : (
                <p className="field__hint">Separate paragraphs with a blank line.</p>
              )}
            </div>
          </section>

          {/* --------------------------- Highlights ----------------------------- */}
          <section className="admin-card" aria-labelledby="admin-highlights-title">
            <h2 id="admin-highlights-title" className="admin-card__title">
              Highlights &amp; discovery
            </h2>

            <div className="field">
              <label htmlFor={ids.features} className="field__label">
                Highlights <span className="field__optional">(optional)</span>
              </label>
              <textarea
                id={ids.features}
                className="input textarea admin-textarea--short"
                value={values.features}
                onChange={(event) => setField("features", event.target.value)}
                placeholder={"One highlight per line\ne.g. Waterproof quilted surface wipes clean in seconds"}
                rows={4}
              />
              <p className="field__hint">One per line, up to 12. Shown under &ldquo;Why you&apos;ll like it&rdquo;.</p>
            </div>

            <div className="field">
              <label htmlFor={ids.tags} className="field__label">
                Search keywords <span className="field__optional">(optional)</span>
              </label>
              <input
                id={ids.tags}
                type="text"
                className="input"
                value={values.tags}
                onChange={(event) => setField("tags", event.target.value)}
                placeholder="dog hammock, back seat cover, pet travel"
              />
              <p className="field__hint">
                Comma-separated words shoppers might search for. The product name and category are searched automatically.
              </p>
            </div>
          </section>

          {/* ------------------------------ Images ------------------------------ */}
          <section className="admin-card" aria-labelledby="admin-images-title">
            <div className="admin-card__head">
              <h2 id="admin-images-title" className="admin-card__title">
                Images
              </h2>
              <span className="admin-card__meta">
                {values.images.length} of {MAX_IMAGES}
              </span>
            </div>
            <p className="field__hint admin-card__intro">
              Paste direct image links (right-click a photo → &ldquo;Copy image address&rdquo;) or paths to files in
              /public. Square photos around 1000&times;1000 px look best. The first image is the main card photo; the
              rest make up the gallery.
            </p>

            <div className="admin-image-rows">
              {values.images.map((image, index) => (
                <div className="admin-image-row" key={index}>
                  <div className="admin-image-row__preview" aria-hidden="true">
                    {image.src.trim() ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={image.src}
                        src={image.src.trim()}
                        alt=""
                        onError={(event) => event.currentTarget.classList.add("is-broken")}
                        onLoad={(event) => event.currentTarget.classList.remove("is-broken")}
                      />
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>

                  <div className="field admin-image-row__field">
                    <label htmlFor={`${ids.images}-${index}-src`} className="field__label">
                      Image URL {index === 0 ? <span className="field__optional">(main)</span> : null}
                    </label>
                    <input
                      id={`${ids.images}-${index}-src`}
                      type="text"
                      inputMode="url"
                      className="input"
                      value={image.src}
                      onChange={(event) => updateImage(index, { src: event.target.value })}
                      placeholder="https://… or /images/products/…"
                    />
                  </div>

                  <div className="field admin-image-row__field">
                    <label htmlFor={`${ids.images}-${index}-alt`} className="field__label">
                      Alt text <span className="field__optional">(optional)</span>
                    </label>
                    <input
                      id={`${ids.images}-${index}-alt`}
                      type="text"
                      className="input"
                      value={image.alt}
                      onChange={(event) => updateImage(index, { alt: event.target.value })}
                      placeholder="Describe what the image shows"
                    />
                  </div>

                  <button
                    type="button"
                    className="admin-icon-btn"
                    onClick={() => removeImage(index)}
                    disabled={values.images.length <= 1}
                    aria-label={`Remove image ${index + 1}`}
                    title="Remove image"
                  >
                    <TrashIcon width={16} height={16} />
                  </button>
                </div>
              ))}
            </div>

            <div className="admin-image-foot">
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={addImage}
                disabled={values.images.length >= MAX_IMAGES}
              >
                <PlusIcon width={15} height={15} aria-hidden="true" />
                Add another image
              </button>
              {errors.images ? <FieldError name="images" /> : null}
            </div>
          </section>
        </div>

        {/* ------------------------------- Sidebar ------------------------------ */}
        <aside className="admin-form-side">
          <section className="admin-card" aria-labelledby="admin-publish-title">
            <h2 id="admin-publish-title" className="admin-card__title">
              Publishing
            </h2>

            <label className="admin-check">
              <input
                type="checkbox"
                checked={values.published}
                onChange={(event) => {
                  setField("published", event.target.checked);
                  clearError("images");
                }}
              />
              <span>
                <span className="admin-check__title">Published</span>
                <span className="admin-check__hint">
                  Visible on the storefront: shop, departments, search, homepage and sitemap. Uncheck to keep it as a
                  private draft.
                </span>
              </span>
            </label>

            <label className="admin-check">
              <input
                type="checkbox"
                checked={values.featured}
                onChange={(event) => setField("featured", event.target.checked)}
              />
              <span>
                <span className="admin-check__title">Featured</span>
                <span className="admin-check__hint">
                  Sorted first by default and eligible for the homepage&apos;s featured row.
                </span>
              </span>
            </label>

            {isEdit && product ? (
              <dl className="admin-meta">
                <div>
                  <dt>Product ID</dt>
                  <dd>{product.id}</dd>
                </div>
                <div>
                  <dt>Web address</dt>
                  <dd>/products/{product.slug}</dd>
                </div>
              </dl>
            ) : (
              <p className="field__hint">
                The product ID and web address are created automatically from the name when you save.
              </p>
            )}

            <div className="admin-form-actions">
              <button type="submit" className="btn btn--primary btn--lg btn--full" disabled={submitting}>
                <CheckIcon width={16} height={16} aria-hidden="true" />
                {submitting ? "Saving…" : isEdit ? "Save changes" : "Create product"}
              </button>
              <Link href="/admin" className="btn btn--ghost btn--full">
                Cancel
              </Link>
            </div>

            {isEdit && product ? (
              <p className="admin-form-side__note">
                Looking for the live page?{" "}
                <a href={`/products/${product.slug}`} target="_blank" rel="noopener noreferrer" className="text-link">
                  {product.published ? "Open on storefront" : "Preview (only works once published)"}
                  <ArrowUpRightIcon width={12} height={12} aria-hidden="true" />
                </a>
              </p>
            ) : null}
          </section>
        </aside>
      </div>
    </form>
  );
}
