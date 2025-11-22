import React from 'react';
import { Search as SearchIcon } from 'lucide-react';

const Search = ({ searchTerm, onSearchChange }) => {
  return (
    <div className="search-container">
      <div className="search-input-wrapper">
        <SearchIcon size={20} className="search-icon" />
        <input
          type="text"
          placeholder="Поиск треков или исполнителей..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="search-input"
        />
      </div>
    </div>
  );
};

export default Search;