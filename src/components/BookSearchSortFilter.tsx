import type { SelectChangeEvent } from '@mui/material';
import {
  Button,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  IconButton,
} from '@mui/material';
import { Search, Clear } from '@mui/icons-material';
import React from 'react';

interface Props {
  search: string;
  category: string;
  sortBy: 'title' | 'year';
  sortDir: 'asc' | 'desc';
  categories: string[];
  onSearchChange: (s: string) => void;
  onCategoryChange: (c: string) => void;
  onSortChange: (by: 'title' | 'year', dir: 'asc' | 'desc') => void;
  onClear: () => void;
}

const BookSearchSortFilter: React.FC<Props> = ({
  search,
  category,
  sortBy,
  sortDir,
  categories,
  onSearchChange,
  onCategoryChange,
  onSortChange,
  onClear,
}) => {
  const hasFilters = search || category !== 'all' || sortBy !== 'title' || sortDir !== 'asc';

  return (
    <div className="bg-white p-4 rounded-2xl shadow-sm flex flex-col md:flex-row gap-4 items-center">
      <TextField
        label="Search by title or author"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="flex-1 min-w-[200px]"
        size="small"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Search color="action" />
            </InputAdornment>
          ),
          endAdornment: search && (
            <InputAdornment position="end">
              <IconButton
                size="small"
                onClick={() => onSearchChange('')}
                edge="end"
              >
                <Clear fontSize="small" />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      <FormControl size="small" className="min-w-[150px]">
        <InputLabel id="category-select-label">Category</InputLabel>
        <Select
          labelId="category-select-label"
          value={category}
          label="Category"
          onChange={(e: SelectChangeEvent) => onCategoryChange(e.target.value)}
          renderValue={(selected) => (
            <div className="flex items-center gap-1">
              <span className="text-sm font-medium">
                {selected === 'all' ? 'All Categories' : selected}
              </span>
            </div>
          )}
        >
          <MenuItem value="all">
            <em>All Categories</em>
          </MenuItem>
          {categories.length > 0 ? (
            categories.map((c) => (
              <MenuItem key={c} value={c}>
                {c}
              </MenuItem>
            ))
          ) : (
            <MenuItem disabled>No categories found</MenuItem>
          )}
        </Select>
      </FormControl>

      <FormControl size="small" className="min-w-[150px]">
        <InputLabel id="sort-select-label">Sort By</InputLabel>
        <Select
          labelId="sort-select-label"
          value={`${sortBy}_${sortDir}`}
          label="Sort By"
          onChange={(e: SelectChangeEvent) => {
            const [by, dir] = e.target.value.split('_');
            onSortChange(by as 'title' | 'year', dir as 'asc' | 'desc');
          }}
          renderValue={(selected) => {
            const [by, dir] = (selected as string).split('_');
            return (
              <div className="flex items-center gap-1">
                <span className="text-sm font-medium">
                  {by === 'title' ? 'Title' : 'Year'}
                </span>
                <span className="text-xs opacity-70">
                  {dir === 'asc' ? '↑' : '↓'}
                </span>
              </div>
            );
          }}
        >
          <MenuItem value="title_asc">
            <div className="flex items-center gap-2">
              <span>Title</span>
              <span className="text-xs opacity-70">A → Z</span>
            </div>
          </MenuItem>
          <MenuItem value="title_desc">
            <div className="flex items-center gap-2">
              <span>Title</span>
              <span className="text-xs opacity-70">Z → A</span>
            </div>
          </MenuItem>
          <MenuItem value="year_asc">
            <div className="flex items-center gap-2">
              <span>Year</span>
              <span className="text-xs opacity-70">↑ Oldest</span>
            </div>
          </MenuItem>
          <MenuItem value="year_desc">
            <div className="flex items-center gap-2">
              <span>Year</span>
              <span className="text-xs opacity-70">↓ Newest</span>
            </div>
          </MenuItem>
        </Select>
      </FormControl>

      <Button 
        onClick={onClear} 
        variant="outlined" 
        className="ml-auto"
        disabled={!hasFilters}
        startIcon={<Clear />}
      >
        Clear Filters
      </Button>
    </div>
  );
};

export default BookSearchSortFilter;
