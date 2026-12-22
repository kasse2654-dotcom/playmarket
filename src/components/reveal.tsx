// Ancien effet d'apparition au défilement, retiré : le contenu est visible tout de suite.
// Le composant reste pour ne pas toucher aux pages qui l'utilisent.
export function Reveal({ children, className = "", as = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "ul" | "ol" }) {
  const Tag = as;
  return <Tag className={className}>{children}</Tag>;
}
