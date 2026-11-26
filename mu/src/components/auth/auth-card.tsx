import { Logo } from "@/components/layout/logo";
export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="container-x py-12 sm:py-20 flex justify-center">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <div className="flex justify-center mb-6"><Logo /></div>
        <h1 className="text-xl font-bold text-center">{title}</h1>
        {subtitle && <p className="text-sm muted text-center mt-1 mb-6">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}
