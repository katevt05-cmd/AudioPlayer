import React from 'react';

const Tabs = ({ activeTab, onTabChange, playlistsCount }) => {
  return (
    <div className="tabs">
      <button 
        className={activeTab === 'all' ? 'active' : ''}
        onClick={() => onTabChange('all')}
      >
        Все треки
      </button>
      <button 
        className={activeTab === 'favorites' ? 'active' : ''}
        onClick={() => onTabChange('favorites')}
      >
        Избранное
      </button>
      <button 
        className={activeTab === 'playlists' ? 'active' : ''}
        onClick={() => onTabChange('playlists')}
      >
        Плейлисты {playlistsCount > 0 && <span className="tab-badge">{playlistsCount}</span>}
      </button>
    </div>
  );
};

export default Tabs;