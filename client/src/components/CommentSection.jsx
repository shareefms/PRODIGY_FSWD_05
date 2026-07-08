import { useState } from 'react';
import api, { avatarInitials, mediaUrl } from '../api/api';
import './CommentSection.css';

export default function CommentSection({ postId, comments = [], onCommentAdded }) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    try {
      const res = await api.post(`/posts/${postId}/comments`, { text });
      onCommentAdded(res.data);
      setText('');
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="comment-section">
      <form onSubmit={handleSubmit} className="comment-form">
        <input
          type="text"
          placeholder="Write a comment..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn btn-primary btn-sm" disabled={loading || !text.trim()}>
          Reply
        </button>
      </form>

      <div className="comment-list">
        {comments.length === 0 && <p className="no-comments">No comments yet. Be the first!</p>}
        {[...comments].reverse().map((comment) => (
          <div key={comment._id} className="comment">
            {comment.user?.avatar ? (
              <img src={mediaUrl(comment.user.avatar)} alt="" className="comment-avatar" />
            ) : (
              <span className="comment-avatar-placeholder">{avatarInitials(comment.user)}</span>
            )}
            <div className="comment-body">
              <span className="comment-author">
                {comment.user?.displayName || comment.user?.username}
              </span>
              <p className="comment-text">{comment.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
