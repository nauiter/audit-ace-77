import { createFileRoute, Link } from "@tanstack/react-router";
import { useAppState } from "@/context/AppStateContext";
import { Workspace } from "@/features/workspace/Workspace";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/projects/$projectId")({
  head: ({ params }) => {
    const title = `QA Workspace · ${params.projectId} — QA Master`;
    const description = `Execute and track the QA audit checklist for project ${params.projectId} with notes, evidence and markdown reports.`;
    const url = `https://audit-ace-77.lovable.app/projects/${params.projectId}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:type", content: "article" },
        { name: "robots", content: "noindex" },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: WorkspacePage,
});

function WorkspacePage() {
  const { projectId } = Route.useParams();
  const { getProject } = useAppState();
  const project = getProject(projectId);

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <h1 className="text-3xl font-black uppercase italic tracking-tighter">
            Projeto não encontrado
          </h1>
          <p className="text-sm text-muted-foreground mt-2">
            Ele pode ter sido excluído ou ainda não foi hidratado.
          </p>
          <Button asChild className="mt-6 rounded-xl font-black uppercase tracking-widest text-xs">
            <Link to="/">Voltar ao Hub</Link>
          </Button>
        </div>
      </div>
    );
  }

  return <Workspace project={project} />;
}
