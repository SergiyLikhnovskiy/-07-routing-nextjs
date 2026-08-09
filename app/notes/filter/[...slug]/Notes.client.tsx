"use client";
import css from "./Notes.module.css";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useDebouncedCallback } from "use-debounce";
import { fetchNotes } from "@/lib/api";
import NoteList from "@/components/NoteList/NoteList";
import SearchBox from "@/components/SearchBox/SearchBox";
import Pagination from "@/components/Pagination/Pagination";
import Modal from "@/components/Modal/Modal";
import NoteForm from "@/components/NoteForm/NoteForm";
import Loader from "@/components/Loader/Loader";
import Error from "./error";
import { useState } from "react";
import { NoteTag } from "@/types/note";

interface NotesClientProps {
  tag?: NoteTag;
}

function NotesClient({ tag }: NotesClientProps) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data, isError, isLoading, error } = useQuery({
    queryKey: ["notes", tag, query, page],
    queryFn: () => fetchNotes({ page, search: query, perPage: 12, tag }),
    placeholderData: keepPreviousData,
    // refetchOnMount: false,
  });

  const notes = data?.notes ?? [];
  const totalPage = data?.totalPages ?? 0;

  const handleChangePage = (newPage: number) => {
    setPage(newPage);
  };

  const searchDebounced = useDebouncedCallback((newValue: string) => {
    setQuery(newValue);
    setPage(1);
  }, 500);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  return (
    <>
      <div className={css.app}>
        <header className={css.toolbar}>
          {<SearchBox onChange={searchDebounced} />}

          {totalPage > 1 && (
            <Pagination
              page={page}
              totalPage={totalPage}
              onChange={handleChangePage}
            />
          )}
          {
            <button className={css.button} onClick={openModal}>
              Create note +
            </button>
          }
        </header>

        {isLoading && <Loader />}
        {isError && <Error error={error} />}
        {notes.length > 0 && <NoteList notes={notes} />}
        {isModalOpen && (
          <Modal onClose={closeModal}>
            <NoteForm onClose={closeModal} />
          </Modal>
        )}
      </div>
    </>
  );
}

export default NotesClient;
