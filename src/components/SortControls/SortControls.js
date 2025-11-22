import React from 'react';
import { ArrowUpDown } from 'lucide-react';

const SortControls = ({ sortBy, sortOrder, onSortChange }) => {
  const sortOptions = [
    { value: 'title', label: 'По названию' },
    { value: 'artist', label: 'По исполнителю' },
    { value: 'album', label: 'По альбому' },
    { value: 'genre', label: 'По жанру' },
    { value: 'duration', label: 'По длительности' }
  ];

  const handleSortChange = (field) => {
    if (sortBy === field) {
      onSortChange(field, sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      onSortChange(field, 'asc');
    }
  };

  return (
    <div className="sort-controls">
      <div className="sort-label">
        <ArrowUpDown size={16} />
        <span>Сортировка:</span>
      </div>
      <div className="sort-buttons">
        {sortOptions.map(option => (
          <button
            key={option.value}
            onClick={() => handleSortChange(option.value)}
            className={`sort-btn ${sortBy === option.value ? 'active' : ''}`}
          >
            {option.label}
            {sortBy === option.value && (
              <span className="sort-order">
                {sortOrder === 'asc' ? ' ↑' : ' ↓'}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SortControls;