"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Briefcase, CheckCircle2, Loader2, ArrowRight } from "lucide-react";
import { useToast } from "@/components/ui/toast-provider";

interface ConvertQuoteButtonProps {
  quoteId: string;
  isConverted?: boolean;
  existingJobId?: string | null;
}

export function ConvertQuoteButton({
  quoteId,
  isConverted = false,
  existingJobId = null,
}: ConvertQuoteButtonProps) {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [jobId, setJobId] = useState<string | null>(existingJobId);

  if (jobId || isConverted) {
    return (
      <Link
        href={jobId ? `/jobs/${jobId}` : "/jobs"}
        className="bg-success hover:bg-success-700 text-white font-medium text-xs py-2 px-3.5 rounded-lg flex items-center gap-1.5 shadow-sm transition-all"
      >
        <Briefcase className="w-3.5 h-3.5" strokeWidth={1.8} />
        <span>Ver Trabajo</span>
        <ArrowRight className="w-3 h-3" />
      </Link>
    );
  }

  const handleConvert = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/quotes/${quoteId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Error al iniciar la orden de trabajo");
      }
      toast.success("Orden de trabajo iniciada correctamente.");
      if (data.jobId) {
        setJobId(data.jobId);
        router.push(`/jobs/${data.jobId}`);
        router.refresh();
      } else {
        router.push("/jobs");
        router.refresh();
      }
    } catch (err: unknown) {
      toast.error(
        "No se pudo crear la Orden de Trabajo: " +
          (err instanceof Error ? err.message : String(err))
      );
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleConvert}
      disabled={loading}
      title="Aprobar presupuesto y pasar a Órdenes de Trabajo"
      className="bg-success hover:bg-success-700 disabled:opacity-60 text-white font-medium text-xs py-2 px-3.5 rounded-lg flex items-center gap-1.5 shadow-sm transition-all cursor-pointer active:scale-95"
    >
      {loading ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>Iniciando...</span>
        </>
      ) : (
        <>
          <CheckCircle2 className="w-3.5 h-3.5 text-success-100" strokeWidth={1.8} />
          <span>Iniciar Obra</span>
        </>
      )}
    </button>
  );
}
