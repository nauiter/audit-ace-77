export function FooterNauiterMaster() {
  return (
    <footer
      role="contentinfo"
      aria-label="Rodapé"
      className="w-full bg-[#0e0e0e] text-white border-t border-white/[0.08] py-8 shadow-[0_-2px_10px_rgba(0,0,0,0.4)]"
    >
      <div className="container mx-auto px-4">
        <div className="text-center space-y-2">
          <a
            href="https://nauitermaster.com/pt"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground transition-colors hover:text-accent inline-block"
            style={{ fontSize: "clamp(0.85rem, 1vw, 1rem)" }}
          >
            © 2026 <strong>Developer - Nauiter Master</strong> | Todos os direitos reservados
          </a>
          <p
            className="text-muted-foreground italic"
            style={{ fontSize: "clamp(0.75rem, 0.9vw, 0.9rem)" }}
          >
            Sic Mundus Creatus Est
          </p>
        </div>
      </div>
    </footer>
  );
}

export default FooterNauiterMaster;
