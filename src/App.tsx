import React, { useEffect, useMemo, useState } from "react";
import { Button, Snackbar, Alert } from "@mui/material";
import axios from "axios";

import type { Book } from "./components/types";
import BookForm from "./components/BookForm";
import BookList from "./components/BookList";
import BookSearchSortFilter from "./components/BookSearchSortFilter";
import { apiClient } from "./api/client";
import LoadingOverlay from "./components/LoadingOverlay";

const initialBooks: Book[] = [];

const App: React.FC = () => {
  const [books, setBooks] = useState<Book[]>(initialBooks);
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Partial<Book> | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string; open: boolean }>({ message: "", open: false });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sortBy, setSortBy] = useState<"title" | "year">("title");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const showError = (message: string) => {
    setError({ message, open: true });
  };

  const handleCloseError = () => {
    setError(prev => ({ ...prev, open: false }));
  };

  const categories = useMemo(
    () => Array.from(new Set(books.map((b) => String(b.category)))).sort(),
    [books]
  );

  const reloadBooks = async () => {
    try {
      const response = await apiClient.get<Book[]>("/books");
      setBooks(response.data);
    } catch (err) {
      const errorMessage = axios.isAxiosError(err)
        ? `Failed to load books: ${err.message}`
        : "An unknown error occurred while loading books";
      showError(errorMessage);
      console.error("Error loading books:", err);
      // Use mock data if API fails
      setBooks([
        {
          id: 1,
          title: "Sample Book 1",
          author: "Author 1",
          year: 2023,
          category: 1,
        },
        {
          id: 2,
          title: "Sample Book 2",
          author: "Author 2",
          year: 2024,
          category: 2,
        },
      ]);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        await reloadBooks();
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSubmit = async (data: {
    id?: number | string;
    title: string;
    author: string;
    year: number;
    category: number;
  }) => {
    try {
      setLoading(true);
      
      if (data.id === undefined) {
        // Create
        const body = {
          title: data.title,
          author: data.author,
          year: data.year,
          category: data.category,
        };
        
        const response = await apiClient.post<Book>("/books", body);
        setBooks((prev) => [response.data, ...prev]);
        showError("Book added successfully!");
      } else {
        // Update
        const numericId = Number(data.id);
        try {
          const response = await apiClient.put<Book>(`/books/${numericId}`, data);
          setBooks((prev) =>
            prev.map((b) =>
              Number(b.id) === numericId ? response.data : b
            )
          );
          showError("Book updated successfully!");
        } catch (err) {
          if (axios.isAxiosError(err) && err.response?.status === 404) {
            // Book not found on server, reload the list
            await reloadBooks();
            showError("Book was not found. The list has been refreshed.");
          } else {
            throw err;
          }
        }
      }
    } catch (err) {
      const errorMessage = axios.isAxiosError(err)
        ? `Failed to save book: ${err.message}`
        : "An unknown error occurred while saving the book";
      showError(errorMessage);
      console.error("Error saving book:", err);
    } finally {
      setLoading(false);
      setOpenForm(false);
    }
  };

  const filteredSorted = useMemo(() => {
    let out = books.slice();
    if (search.trim()) {
      const q = search.toLowerCase();
      out = out.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q)
      );
    }
    if (category !== "all")
      out = out.filter((b) => String(b.category) === category);

    out.sort((a, b) => {
      if (sortBy === "title") {
        const r = a.title.localeCompare(b.title);
        return sortDir === "asc" ? r : -r;
      } else {
        const r = a.year - b.year;
        return sortDir === "asc" ? r : -r;
      }
    });
    return out;
  }, [books, search, category, sortBy, sortDir]);

  const titlesForValidate = useMemo(() => {
    const excludeId = editing?.id as number | undefined;
    return books
      .filter((b) => (excludeId ? String(b.id) !== String(excludeId) : true))
      .map((b) => b.title.trim().toLowerCase());
  }, [books, editing]);

  const handleDelete = async (id: number) => {
    try {
      setLoading(true);
      await apiClient.delete(`/books/${id}`);
      setBooks((prev) => prev.filter((b) => Number(b.id) !== id));
      showError("Book deleted successfully!");
    } catch (err) {
      const errorMessage = axios.isAxiosError(err)
        ? `Failed to delete book: ${err.message}`
        : "An unknown error occurred while deleting the book";
      showError(errorMessage);
      console.error("Error deleting book:", err);
      
      // If delete fails, try to reload the list to ensure consistency
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        await reloadBooks();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">📚 Book Library Manager</h1>

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Book List</h2>
        <Button
          variant="contained"
          color="primary"
          onClick={() => {
            setEditing(undefined);
            setOpenForm(true);
          }}
        >
          Add New Book
        </Button>
      </div>

      <div className="mt-4">
        <BookSearchSortFilter
          search={search}
          category={category}
          sortBy={sortBy}
          sortDir={sortDir}
          categories={categories}
          onSearchChange={setSearch}
          onCategoryChange={setCategory}
          onSortChange={(by, dir) => {
            setSortBy(by);
            setSortDir(dir);
          }}
          onClear={() => {
            setSearch("");
            setCategory("all");
            setSortBy("title");
            setSortDir("asc");
          }}
        />
      </div>

      <div className="mt-6">
        <BookList
          books={filteredSorted}
          onEdit={(b) => {
            setEditing(b);
            setOpenForm(true);
          }}
          onDelete={handleDelete}
        />
      </div>

      <BookForm
        open={openForm}
        initial={editing}
        onClose={() => setOpenForm(false)}
        onSubmit={handleSubmit}
        existingTitles={titlesForValidate}
      />

      <LoadingOverlay open={loading} />
      
      <Snackbar
        open={error.open}
        autoHideDuration={6000}
        onClose={handleCloseError}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseError} severity={error.message.includes('successfully') ? 'success' : 'error'} sx={{ width: '100%' }}>
          {error.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default App;
