import Image from "next/image";
import { ProjectArt } from "./ProjectArt";
import type { Project } from "@/data/projects";

/**
 * A project's visual: its real screenshot filling the card when it has one,
 * otherwise the drawn illustration. Both use the `project-art` class, so card hover and
 * the case-page settle animation apply to either.
 */
export function ProjectVisual({ project, id, sizes }: { project: Project; id: string; sizes: string }) {
  if (!project.image) return <ProjectArt variant={project.art} id={id} className="project-art" />;
  const { src, width, height, alt } = project.image;
  return (
    <div className="project-art project-shot">
      <Image src={src} width={width} height={height} alt={alt} sizes={sizes} className="shot-img" />
    </div>
  );
}
