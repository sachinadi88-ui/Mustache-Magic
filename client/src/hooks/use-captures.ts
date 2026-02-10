import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertCapture } from "@shared/routes";

// GET /api/captures
export function useCaptures() {
  return useQuery({
    queryKey: [api.captures.list.path],
    queryFn: async () => {
      const res = await fetch(api.captures.list.path);
      if (!res.ok) throw new Error("Failed to fetch captures");
      // Use the Zod schema from routes for validation if needed, 
      // but for now we trust the API response matches the type
      return await res.json() as Promise<InsertCapture[] & { id: number, createdAt: string }[]>;
    },
  });
}

// POST /api/captures
export function useCreateCapture() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertCapture) => {
      // Validate input before sending using schema from routes if desired
      // api.captures.create.input.parse(data); 

      const res = await fetch(api.captures.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to save capture");
      }
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.captures.list.path] });
    },
  });
}
