import { createFileRoute } from "@tanstack/react-router";
import { ProjectHub } from "@/features/project-hub/ProjectHub";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "QA Master · Project Hub" },
      {
        name: "description",
        content: "Sistema local-first de análise de qualidade multi-projeto.",
      },
    ],
  }),
  component: ProjectHub,
});
