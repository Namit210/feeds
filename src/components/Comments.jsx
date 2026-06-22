import { useState, useRef, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export default function Comments({ post, user, token, onClose, onPostUpdate }) {
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef(null);

  // Auto-scroll to bottom when new comment is added or when drawer is opened
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [post.comments]);

  const handleSendComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/posts/${post._id}/comment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ text: commentText })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to post comment');
      }

      setCommentText('');
      if (onPostUpdate) {
        onPostUpdate(data.post);
      }
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.slice(0, 2).toUpperCase();
  };

  const formatCommentDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="comments-drawer-backdrop" onClick={onClose}>
      <div className="comments-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="comments-header">
          <h3>Comments ({post.comments.length})</h3>
          <button className="close-drawer-btn" onClick={onClose}>
            <svg style={{ width: '16px', height: '16px' }} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        <div className="comments-list" ref={listRef}>
          {post.comments.length === 0 ? (
            <div className="no-comments">
              <p>No comments yet.</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Be the first to share your thoughts!</p>
            </div>
          ) : (
            post.comments.map((comment) => (
              <div key={comment._id || comment.createdAt} className="comment-item">
                <div className="avatar-circle" style={{ width: '32px', height: '32px', fontSize: '13px' }}>
                  {getInitials(comment.username)}
                </div>
                <div className="comment-bubble">
                  <div className="comment-user-row">
                    <span className="comment-username">
                      {comment.username.charAt(0).toUpperCase() + comment.username.slice(1)}
                    </span>
                    <span className="comment-time">{formatCommentDate(comment.createdAt)}</span>
                  </div>
                  <div className="comment-text">{comment.text}</div>
                </div>
              </div>
            ))
          )}
        </div>

        <form className="comment-input-form" onSubmit={handleSendComment}>
          <input
            type="text"
            placeholder="Write a comment..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            disabled={loading}
          />
          <button 
            className="comment-send-btn" 
            type="submit" 
            disabled={loading || !commentText.trim()}
          >
            <svg style={{ width: '18px', height: '18px' }} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"></path>
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}
