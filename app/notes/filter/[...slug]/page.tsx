import { fetchNotes } from "@/lib/api";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import React from "react";
import NotesClient from "./Notes.client";
import { NoteTag } from "@/types/note";

interface Props {
  params: Promise<{ slug: string[] }>;
}

export default async function NotesPage({ params }: Props) {
  const { slug } = await params;

  const tag = slug[0] === "all" ? undefined : (slug[0] as NoteTag);

  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: ["notes", tag, "", 1],
    queryFn: () => fetchNotes({ page: 1, perPage: 12, tag }),
  });
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      {<NotesClient tag={tag} />}
    </HydrationBoundary>
  );
}
