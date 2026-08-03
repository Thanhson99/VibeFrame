export const queryKeys = {
  currentUser: ["current-user"] as const,
  templates: {
    all: ["templates"] as const,
    detail: (slug: string) => ["templates", slug] as const
  },
  projects: {
    all: ["projects"] as const,
    detail: (id: string) => ["projects", id] as const
  },
  renders: {
    all: ["renders"] as const,
    detail: (id: string) => ["renders", id] as const
  }
};
