import { useEffect, useState, useCallback } from 'react';
import api from '../api/api';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [trendingTags, setTrendingTags] = useState([]);
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (activeTag) params.tag = activeTag;
      if (search) params.search = search;
      const res = await api.get('/posts', { params });
      setPosts(res.data);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [activeTag, search]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  useEffect(() => {
    api.get('/posts/tags/trending').then((res) => setTrendingTags(res.data)).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPosts();
  };

  const handleTagClick = (tag) => {
    setActiveTag((prev) => (prev === tag ? '' : tag));
    setSearch('');
  };

  return (
    <main className="main-content">
      <CreatePost onPostCreated={(post) => setPosts((prev) => [post, ...prev])} />

      <form className="search-bar" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search posts or tags..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit" className="btn btn-ghost btn-sm">
          Search
        </button>
      </form>

      {trendingTags.length > 0 && (
        <div className="trending-tags">
          <span className="label">Trending:</span>
          {trendingTags.map(({ tag, count }) => (
            <button
              key={tag}
              className="tag"
              style={activeTag === tag ? { background: 'rgba(99, 102, 241, 0.4)' } : {}}
              onClick={() => handleTagClick(tag)}
            >
              #{tag} ({count})
            </button>
          ))}
          {activeTag && (
            <button className="btn btn-ghost btn-sm" onClick={() => setActiveTag('')}>
              Clear filter
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div className="empty-state">Loading feed...</div>
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <h3>No posts yet</h3>
          <p>Be the first to share something, or try a different search.</p>
        </div>
      ) : (
        posts.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            onUpdate={(updated) =>
              setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)))
            }
            onDelete={(id) => setPosts((prev) => prev.filter((p) => p._id !== id))}
            onTagClick={handleTagClick}
          />
        ))
      )}
    </main>
  );
}
