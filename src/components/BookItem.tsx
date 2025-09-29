import { Card, CardContent, IconButton, Typography } from "@mui/material";
import { Delete, Edit } from "@mui/icons-material";
import { useState } from "react";
import type { Book } from "./types";
import DeleteConfirmationDialog from "./DeleteConfirmationDialog";

interface Props {
  book: Book;
  onEdit: (b: Book) => void;
  onDelete: (id: number) => void;
}

const BookItem: React.FC<Props> = ({ book, onEdit, onDelete }) => {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    onDelete(Number(book.id));
    setDeleteDialogOpen(false);
  };

  const handleCloseDialog = () => {
    setDeleteDialogOpen(false);
  };

  return (
    <>
      <Card className="rounded-xl shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="flex justify-between items-center">
          <div>
            <Typography variant="h6">{book.title}</Typography>
            <Typography variant="body2" className="text-gray-600">
              {book.author} • {book.year} • {book.category}
            </Typography>
          </div>
          <div className="flex gap-2">
            <IconButton 
              size="small" 
              onClick={(e) => {
                e.stopPropagation();
                onEdit(book);
              }}
              aria-label="Edit book"
            >
              <Edit fontSize="small" />
            </IconButton>
            <IconButton 
              size="small" 
              onClick={handleDeleteClick}
              aria-label="Delete book"
            >
              <Delete fontSize="small" />
            </IconButton>
          </div>
        </CardContent>
      </Card>

      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onClose={handleCloseDialog}
        onConfirm={handleConfirmDelete}
        title="Delete Book"
        message={`Are you sure you want to delete "${book.title}"? This action cannot be undone.`}
      />
    </>
  )
};

export default BookItem;
