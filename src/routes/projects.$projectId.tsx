import { createFileRoute, Link } from "@tanstack/react-router";
import { useAppState } from "@/context/AppStateContext";
import { Workspace } from "@/features/workspace/Workspace";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/projects/$projectId")({
  head: ({ params }) => ({
    meta: [{ title: `QA Workspace · ${params.projectId}` }],
  }),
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
