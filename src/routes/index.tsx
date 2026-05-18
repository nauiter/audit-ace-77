import { createFileRoute } from "@tanstack/react-router";
import { ProjectHub } from "@/features/project-hub/ProjectHub";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "QA Master — Project Hub" },
      {
        name: "description",
        content: "Local-first multi-project hub to create, track and export software QA audits with gamified progress.",
      },
      { property: "og:title", content: "QA Master — Project Hub" },
      {
        property: "og:description",
        content: "Local-first multi-project hub to create, track and export software QA audits with gamified progress.",
      },
      { property: "og:url", content: "https://audit-ace-77.lovable.app/" },
    ],
    links: [{ rel: "canonical", href: "https://audit-ace-77.lovable.app/" }],
  }),
  component: ProjectHub,
});
