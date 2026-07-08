import { useState } from 'react';
import api from '../api/api';
import './CreatePost.css';

export default function CreatePost({ onPostCreated }) {
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [media, setMedia] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setMedia(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('content', content);
      formData.append('tags', tags);
      if (media) formData.append('media', media);

      const res = await api.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setContent('');
      setTags('');
      setMedia(null);
      setPreview('');
      onPostCreated(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card create-post">
      <h2 className="create-post-title">Share something</h2>
      <form onSubmit={handleSubmit}>
        <textarea
          placeholder="What's on your mind?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
        />
        <input
          type="text"
          placeholder="Tags (comma separated, e.g. travel, food, tech)"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          style={{ marginTop: 12 }}
        />
        <label className="file-input-label">
          <span>📎 Attach image or video</span>
          <input type="file" accept="image/*,video/*" onChange={handleFileChange} />
        </label>
        {preview && (
          <div className="file-preview">
            {media?.type.startsWith('video/') ? (
              <video src={preview} controls />
            ) : (
              <img src={preview} alt="Preview" />
            )}
          </div>
        )}
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={loading || !content.trim()} style={{ marginTop: 16 }}>
          {loading ? 'Posting...' : 'Post'}
        </button>
      </form>
    </div>
  );
}
