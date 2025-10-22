import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  Download,
  Expand,
  History,
  Image as ImageIcon,
  Share2,
  Sparkles,
  Upload,
} from "lucide-react";

export function AiGeneratorSimple() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 lg:flex-row lg:px-0">
      <Card className="flex flex-1 flex-col gap-5 rounded-3xl border-0 bg-sky-100/90 p-6 shadow-md ring-1 ring-sky-200/80 backdrop-blur-sm transition-colors dark:bg-sky-900/60 dark:ring-sky-900/40">
        <div>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              Upload Image
            </h2>
            <Button variant="ghost" size="sm" className="gap-2 text-sky-700 dark:text-sky-300">
              <Upload className="h-4 w-4" />
              Upload
            </Button>
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Drop a reference frame to guide your video generation.
          </p>
        </div>

        <div className="relative flex h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-sky-300 bg-amber-200/80 text-center text-slate-700 transition hover:border-sky-400 hover:bg-amber-200 dark:border-sky-700 dark:bg-amber-300/80 dark:text-slate-800 dark:hover:border-sky-500">
          <ImageIcon className="h-10 w-10" />
          <span className="mt-2 text-sm font-medium">Drag &amp; drop or click to upload</span>
          <span className="text-xs text-slate-600 dark:text-slate-700">
            Supported formats: JPG, PNG
          </span>
          <input
            type="file"
            accept="image/png,image/jpeg"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="prompt" className="text-base font-semibold text-slate-900 dark:text-slate-50">
            Prompt
          </Label>
          <Textarea
            id="prompt"
            placeholder="Describe the scene you want Sora to create..."
            className="min-h-[160px] resize-none rounded-2xl border-0 bg-amber-100/80 text-slate-900 placeholder:text-slate-500 focus-visible:ring-2 focus-visible:ring-sky-500 dark:bg-amber-200/70 dark:text-slate-900"
          />
        </div>

        <div className="mt-auto flex flex-col gap-4 rounded-2xl border-0 bg-white/80 p-4 shadow-inner ring-1 ring-slate-200/70 backdrop-blur-sm dark:bg-slate-900/60 dark:ring-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <Sparkles className="h-4 w-4 text-amber-500" />
              Credits required: 3
            </div>
            <div className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Balance: 10
            </div>
          </div>
          <Button className="h-11 rounded-full bg-gradient-to-r from-sky-500 to-sky-600 text-white shadow hover:from-sky-500 hover:to-sky-500">
            Create
          </Button>
        </div>
      </Card>

      <Card className="flex flex-1 flex-col gap-5 rounded-3xl border-0 bg-sky-100/90 p-6 shadow-md ring-1 ring-sky-200/80 backdrop-blur-sm transition-colors dark:bg-sky-900/60 dark:ring-sky-900/40">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              Sora 2 AI Video Result
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Preview the generated video frames once they&apos;re ready.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            className={cn(
              "gap-2 rounded-full bg-white/80 px-3 text-slate-800 shadow-sm transition hover:bg-white dark:bg-slate-900/70 dark:text-slate-100"
            )}
          >
            <History className="h-4 w-4" />
            View History
          </Button>
        </div>

        <div className="flex flex-1 items-center justify-center rounded-2xl border border-sky-200 bg-amber-200/90 text-slate-700 dark:border-sky-800 dark:bg-amber-300/80 dark:text-slate-900">
          <span className="text-sm font-medium">Video preview will appear here</span>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon" }),
              "h-12 w-12 rounded-2xl bg-slate-900/80 text-white shadow-md transition hover:-translate-y-0.5 hover:bg-slate-900 dark:bg-slate-800"
            )}
          >
            <Download className="h-5 w-5" />
          </button>
          <button
            type="button"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon" }),
              "h-12 w-12 rounded-2xl bg-slate-200/90 text-slate-800 shadow-md transition hover:-translate-y-0.5 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-100"
            )}
          >
            <Share2 className="h-5 w-5" />
          </button>
          <button
            type="button"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon" }),
              "h-12 w-12 rounded-2xl bg-slate-200/90 text-slate-800 shadow-md transition hover:-translate-y-0.5 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-100"
            )}
          >
            <Expand className="h-5 w-5" />
          </button>
        </div>
      </Card>
    </div>
  );
}
