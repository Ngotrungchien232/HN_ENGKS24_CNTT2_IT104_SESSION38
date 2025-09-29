import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import React, { useEffect, useState } from "react";

import type { Book } from "./types";

interface Props {
  open: boolean;
  initial?: Partial<Book>;
  onClose: () => void;
  onSubmit: (data: {
    id?: number;
    title: string;
    author: string;
    year: number;
    category: number;
  }) => void;
  existingTitles?: string[]; // lowercase titles to check duplicate
}

const BookForm: React.FC<Props> = ({
  open,
  initial = {},
  onClose,
  onSubmit,
  existingTitles = [],
}) => {
  const [title, setTitle] = useState(initial.title ?? "");
  const [author, setAuthor] = useState(initial.author ?? "");
  const [year, setYear] = useState(initial.year ?? new Date().getFullYear());
  const [category, setCategory] = useState<number>(
    typeof initial.category === "number" ? initial.category : 1
  );

  const [errors, setErrors] = useState<{
    title?: string;
    author?: string;
    year?: string;
    category?: string;
  }>({});

  useEffect(() => {
    setTitle(initial.title ?? "");
    setAuthor(initial.author ?? "");
    setYear(initial.year ?? new Date().getFullYear());
    setCategory(typeof initial.category === "number" ? initial.category : 1);
    setErrors({});
  }, [initial, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: {
      title?: string;
      author?: string;
      year?: string;
      category?: string;
    } = {};
    if (!title.trim()) nextErrors.title = "Title không được để trống";
    else if (!initial.id && existingTitles.includes(title.trim().toLowerCase()))
      nextErrors.title = "Title đã tồn tại";
    if (!author.trim()) nextErrors.author = "Author không được để trống";
    if (!year || Number(year) <= 0) nextErrors.year = "Year phải > 0";
    if (!category || Number(category) <= 0)
      nextErrors.category = "Category phải > 0";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      id: typeof initial.id === "number" ? (initial.id as number) : undefined,
      title: title.trim(),
      author: author.trim(),
      year: Number(year),
      category: Number(category),
    });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle>{initial.id ? "Edit Book" : "Add Book"}</DialogTitle>
        <DialogContent className="flex flex-col gap-[15px] space-y-4 !pt-2">
          <TextField
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            fullWidth
            variant="outlined"
            size="small"
            error={!!errors.title}
            helperText={errors.title}
          />
          <TextField
            label="Author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            fullWidth
            variant="outlined"
            size="small"
            error={!!errors.author}
            helperText={errors.author}
          />
          <TextField
            label="Year"
            type="number"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            fullWidth
            variant="outlined"
            size="small"
            error={!!errors.year}
            helperText={errors.year}
          />
          <TextField
            label="Category"
            type="number"
            value={category}
            onChange={(e) => setCategory(Number(e.target.value))}
            fullWidth
            variant="outlined"
            size="small"
            error={!!errors.category}
            helperText={errors.category}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">
            {initial.id ? "Save" : "Add"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default BookForm;
