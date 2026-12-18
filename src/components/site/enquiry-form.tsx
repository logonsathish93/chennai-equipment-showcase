import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, LoaderCircle, MessageCircle, Send } from "lucide-react";
import { submitEnquiry } from "@/lib/public-content.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trackConversion, whatsappUrl } from "@/lib/whatsapp";

type Fields = {
  name: string;
  company_name: string;
  mobile: string;
  email: string;
  product_interest: string;
  project_location: string;
  required_capacity: string;
  requirements: string;
  website?: string;
};

export function EnquiryForm({
  products,
  defaultProduct = "",
  heading = "Tell us about your requirement",
}: {
  products: string[];
  defaultProduct?: string;
  heading?: string;
}) {
  const [submitted, setSubmitted] = useState<Fields | null>(null);
  const [reference, setReference] = useState("");
  const runSubmit = useServerFn(submitEnquiry);
  const mutation = useMutation({
    mutationFn: runSubmit,
    onSuccess: (result, variables) => {
      const input = (variables as { data: Fields } | undefined)?.data;
      if (result.ok && input) {
        setReference(result.id);
        setSubmitted(input);
        trackConversion("form_submission", input.product_interest);
      }
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data: Fields = {
      name: String(form.get("name") ?? ""),
      company_name: String(form.get("company_name") ?? ""),
      mobile: String(form.get("mobile") ?? ""),
      email: String(form.get("email") ?? ""),
      product_interest: String(form.get("product_interest") ?? ""),
      project_location: String(form.get("project_location") ?? ""),
      required_capacity: String(form.get("required_capacity") ?? ""),
      requirements: String(form.get("requirements") ?? ""),
      website: String(form.get("website") ?? ""),
    };
    mutation.mutate({ data });
  }

  if (submitted) {
    return (
      <div
        className="rounded-2xl border border-primary/25 bg-primary-soft p-8 text-center"
        role="status"
      >
        <CheckCircle2 className="mx-auto size-12 text-primary" />
        <h3 className="mt-5 text-2xl font-extrabold">Thank you. Your enquiry has been received.</h3>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
          Your requirements are stored for the Chennai Equipments team to review. Reference:{" "}
          {reference.slice(0, 8).toUpperCase()}
        </p>
        <a
          href={whatsappUrl(
            submitted.product_interest,
            submitted.company_name,
            submitted.project_location,
          )}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackConversion("whatsapp_click", submitted.product_interest)}
          className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-6 text-xs font-extrabold text-primary-foreground hover:bg-primary-dark"
        >
          <MessageCircle className="size-4" />
          CONTINUE ON WHATSAPP
        </a>
        <button
          type="button"
          onClick={() => {
            setSubmitted(null);
            mutation.reset();
          }}
          className="mt-5 block w-full text-xs font-bold text-primary-dark hover:underline"
        >
          Submit another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
      <h3 className="text-2xl font-extrabold">{heading}</h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Fields marked * are required. Technical details can be confirmed during the project
        discussion.
      </p>
      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <Field label="Name" name="name" required autoComplete="name" />
        <Field label="Company Name" name="company_name" autoComplete="organization" />
        <Field label="Mobile Number" name="mobile" required type="tel" autoComplete="tel" />
        <Field label="Email Address" name="email" required type="email" autoComplete="email" />
        <div className="space-y-2">
          <Label htmlFor="product_interest">Product Interested In</Label>
          <select
            id="product_interest"
            name="product_interest"
            defaultValue={defaultProduct}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-hidden focus:border-primary"
          >
            <option value="">General equipment enquiry</option>
            {products.map((product) => (
              <option key={product} value={product}>
                {product}
              </option>
            ))}
          </select>
        </div>
        <Field label="Project Location" name="project_location" autoComplete="address-level2" />
        <div className="sm:col-span-2">
          <Field label="Required Capacity" name="required_capacity" placeholder="Share if known" />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="requirements">Project Requirements</Label>
          <Textarea
            id="requirements"
            name="requirements"
            rows={5}
            maxLength={3000}
            placeholder="Application, process, site conditions, timeline or any details you would like us to consider"
            className="resize-y"
          />
        </div>
      </div>
      <div className="absolute -left-[10000px] top-auto size-px overflow-hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {mutation.isError || mutation.data?.ok === false ? (
        <p role="alert" className="mt-5 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {mutation.data?.ok === false
            ? mutation.data.message
            : "Please check the entered details and try again."}
        </p>
      ) : null}
      <Button
        type="submit"
        size="lg"
        disabled={mutation.isPending}
        className="mt-6 h-12 w-full text-xs font-extrabold tracking-[0.08em]"
      >
        {mutation.isPending ? <LoaderCircle className="animate-spin" /> : <Send />}
        {mutation.isPending ? "SUBMITTING…" : "SUBMIT ENQUIRY"}
      </Button>
    </form>
  );
}

function Field({
  label,
  name,
  required = false,
  type = "text",
  autoComplete,
  placeholder,
}: {
  label: string;
  name: string;
  required?: boolean;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>
        {label}
        {required ? " *" : ""}
      </Label>
      <Input
        id={name}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        maxLength={name === "requirements" ? 3000 : 255}
        className="h-10"
      />
    </div>
  );
}
