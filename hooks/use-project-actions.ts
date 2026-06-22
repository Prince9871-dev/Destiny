"use client"

import { useState } from "react"
import { useRouter, usePathname } from "next/navigation"

export interface ProjectRow {
  id: string
  name: string
}

export type DialogType = "create" | "rename" | "delete" | null



export function useProjectActions() {
  const router = useRouter()
  const pathname = usePathname()

  const [dialogType, setDialogType] = useState<DialogType>(null)
  const [activeProject, setActiveProject] = useState<ProjectRow | null>(null)
  const [name, setName] = useState("")
  const [loading, setLoading] = useState(false)

  const openCreate = () => {
    setName("")
    setActiveProject(null)
    setDialogType("create")
  }

  const openRename = (project: ProjectRow) => {
    setName(project.name)
    setActiveProject(project)
    setDialogType("rename")
  }

  const openDelete = (project: ProjectRow) => {
    setActiveProject(project)
    setDialogType("delete")
  }

  const close = () => {
    setDialogType(null)
    setActiveProject(null)
    setName("")
  }

  const handleNameChange = (value: string) => {
    setName(value)
  }

  const submit = async () => {
    if (!name.trim() && dialogType !== "delete") return
    setLoading(true)

    try {
      if (dialogType === "create") {
        const res = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name.trim() }),
        })
        if (res.ok) {
          const { project } = (await res.json()) as { project: { id: string } }
          router.push(`/editor/${project.id}`)
        }
      } else if (dialogType === "rename" && activeProject) {
        await fetch(`/api/projects/${activeProject.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name.trim() }),
        })
        close()
        router.refresh()
      } else if (dialogType === "delete" && activeProject) {
        await fetch(`/api/projects/${activeProject.id}`, { method: "DELETE" })
        const isActive = pathname === `/editor/${activeProject.id}`
        close()
        if (isActive) {
          router.push("/editor")
        } else {
          router.refresh()
        }
      }
    } finally {
      setLoading(false)
    }
  }

  return {
    dialogType,
    activeProject,
    name,
    loading,
    openCreate,
    openRename,
    openDelete,
    close,
    handleNameChange,
    submit,
  }
}
