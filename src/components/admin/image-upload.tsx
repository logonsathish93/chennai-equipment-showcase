import { useState } from "react";
import { ImagePlus, LoaderCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export function ImageUpload({
  value,
  previewUrl,
  onChange,
  label = "Product image",
}: {
  value: string;
  previewUrl: string;
  onChange: (storagePath: string, signedUrl: string) => void;
  label?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function upload(file: File | undefined) {
    if (!file) return;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
      setError("Choose a JPG, PNG, WebP or AVIF image.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("The image must be smaller than 8 MB.");
      return;
    }
    setUploading(true);
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      setError("Your session has expired. Please sign in again.");
      setUploading(false);
      return;
    }
    const extension = file.type === "image/jpeg" ? "jpg" : (file.type.split("/")[1] ?? "webp");
    const path = `uploads/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from("website-assets")
      .upload(path, file, { cacheControl: "3600", upsert: false });
    if (uploadError) {
      setError("The image could not be uploaded. Please try again.");
      setUploading(false);
      return;
    }
    const { data: signed, error: signedError } = await supabase.storage
      .from("website-assets")
      .createSignedUrl(path, 60 * 60 * 24 * 7);
    setUploading(false);
    if (signedError) {
      setError("The image was uploaded but its preview could not be created.");
      return;
    }
    onChange(`storage://${path}`, signed.signedUrl);
  }

  return (
    <div className="rounded-xl border bg-secondary p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="grid size-28 shrink-0 place-items-center overflow-hidden rounded-lg border bg-background">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Selected upload preview"
              className="size-full object-cover"
            />
          ) : (
            <ImagePlus className="size-7 text-muted-foreground" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">{label}</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            JPG, PNG, WebP or AVIF. Maximum 8 MB.
          </p>
          <div className="mt-3">
            <Button type="button" variant="outline" size="sm" disabled={uploading} asChild>
              <label className="cursor-pointer">
                {uploading ? <LoaderCircle className="animate-spin" /> : <ImagePlus />}
                {uploading ? "Uploading…" : "Upload image"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="sr-only"
                  disabled={uploading}
                  onChange={(event) => {
                    void upload(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
              </label>
            </Button>
          </div>
        </div>
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-xs text-destructive">
          {error}
        </p>
      ) : null}
      <p className="mt-3 break-all text-[10px] text-muted-foreground">
        {value || "No image selected"}
      </p>
    </div>
  );
}
