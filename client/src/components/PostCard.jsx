import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api, { avatarInitials, mediaUrl } from '../api/api';
import CommentSection from './CommentSection';
import './PostCard.css';

export default function PostCard({ post: initialPost, onUpdate, onDelete, onTagClick }) {
  const { user } = useAuth();
  const [post, setPost] = useState(initialPost);
  const [showComments, setShowComments] = useState(false);
  const [liking, setLiking] = useState(false);

  const isLiked = post.likes?.some((id) => String(id) === String(user._id));
  const isAuthor = String(post.author._id) === String(user._id);

  const handleLike = async () => {
    if (liking) return;
    setLiking(true);
    try {
      const res = await api.put(`/posts/${post._id}/like`);
      setPost(res.data);
      onUpdate?.(res.data);
    } catch {
      /* ignore */
    } finally {
      setLiking(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this post?')) return;
    try {
      await api.delete(`/posts/${post._id}`);
      onDelete?.(post._id);
    } catch {
      /* ignore */
    }
  };

  const handleCommentAdded = (updated) => {
    setPost(updated);
    onUpdate?.(updated);
  };

  const timeAgo = (date) => {
    const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  return (
    <article className="card post-card">
      <header className="post-header">
        <Link to={`/profile/${post.author.username}`} className="post-author">
          {post.author.avatar ? (
            <img src={mediaUrl(post.author.avatar)} alt="" className="post-avatar" />
          ) : (
            <span className="post-avatar-placeholder">{avatarInitials(post.author)}</span>
          )}
          <div>
            <span className="post-author-name">{post.author.displayName || post.author.username}</span>
            <span className="post-meta">@{post.author.username} · {timeAgo(post.createdAt)}</span>
          </div>
        </Link>
        {isAuthor && (
          <button className="btn btn-ghost btn-sm post-delete" onClick={handleDelete}>
            Delete
          </button>
        )}
      </header>

      <p className="post-content">{post.content}</p>

      {post.media && (
        <div className="post-media">
          {post.mediaType === 'video' ? (
            <video src={mediaUrl(post.media)} controls />
          ) : (
            <img src={mediaUrl(post.media)} alt="Post media" />
          )}
        </div>
      )}

      {post.tags?.length > 0 && (
        <div className="tag-list">
          {post.tags.map((tag) => (
            <button key={tag} className="tag" onClick={() => onTagClick?.(tag)}>
              #{tag}
            </button>
          ))}
        </div>
      )}

      <footer className="post-actions">
        <button
          className={`post-action-btn ${isLiked ? 'liked' : ''}`}
          onClick={handleLike}
          disabled={liking}
        >
          {isLiked ? '❤️' : '🤍'} {post.likes?.length || 0}
        </button>
        <button className="post-action-btn" onClick={() => setShowComments(!showComments)}>
          💬 {post.comments?.length || 0}
        </button>
      </footer>

      {showComments && (
        <CommentSection postId={post._id} comments={post.comments} onCommentAdded={handleCommentAdded} />
      )}
    </article>
  );
}
