import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export default function Post({ post, user, token, onPostUpdate, onCommentClick }) {
  const [following, setFollowing] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.slice(0, 2).toUpperCase();
  };

  const getBadge = (uname) => {
    if (!uname) return null;
    const charCodeSum = uname.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
    const code = charCodeSum % 3;
    if (code === 0) return { label: 'Silver', className: 'silver' };
    if (code === 1) return { label: 'Bronze', className: 'bronze' };
    return null; // no badge
  };

  const formatPostDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      // Format: Mon, 22 Jun, 2026, 01:38:03 pm
      const options = {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      };
      
      const formatted = new Intl.DateTimeFormat('en-US', options).format(date);
      // Replace comma after year
      return formatted.replace(/(\d{4}),/, '$1,');
    } catch (e) {
      return dateStr;
    }
  };

  const handleLike = async () => {
    if (likeLoading) return;
    setLikeLoading(true);

    try {
      const response = await fetch(`${API_URL}/posts/${post._id}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update like');
      }

      if (onPostUpdate) {
        onPostUpdate(data.post);
      }
    } catch (error) {
      alert(error.message);
    } finally {
      setLikeLoading(false);
    }
  };

  const isLikedByMe = post.likes.some(like => like.userId === user?._id || like.userId === user?.id);
  const badge = getBadge(post.username);
  const formattedDate = formatPostDate(post.createdAt);

  const getLikeText = () => {
    if (post.likes.length === 0) return '';
    if (post.likes.length === 1) {
      return `Liked by ${post.likes[0].username}`;
    }
    if (post.likes.length === 2) {
      return `Liked by ${post.likes[0].username} and ${post.likes[1].username}`;
    }
    return `Liked by ${post.likes[0].username} and ${post.likes.length - 1} others`;
  };

  return (
    <div className="post-card">
      <div className="post-card-header">
        <div className="post-user-info">
          <div className="avatar-circle">
            {getInitials(post.username)}
          </div>
          <div className="post-meta">
            <div className="post-user-name-row">
              <span className="post-user-name">
                {post.username.charAt(0).toUpperCase() + post.username.slice(1)}
              </span>
              {badge && (
                <span className={`badge ${badge.className}`}>{badge.label}</span>
              )}
            </div>
            <div className="post-username-time">
              <span>@{post.username}</span>
              <span className="post-bullet-dot">•</span>
              <span>{formattedDate}</span>
            </div>
          </div>
        </div>
        <button 
          className={`follow-btn ${following ? 'following' : ''}`}
          onClick={() => setFollowing(!following)}
        >
          {following ? 'Following' : 'Follow'}
        </button>
      </div>

      <div className="post-content">
        {post.textContent}
      </div>

      {post.imageUrl && (
        <div className="post-image-wrapper">
          <img 
            className="post-image" 
            src={post.imageUrl.startsWith('/uploads') ? `http://localhost:3000${post.imageUrl}` : post.imageUrl} 
            alt="Post attachment" 
            onError={(e) => {
              e.target.style.display = 'none'; // hide if failed to load
            }}
          />
        </div>
      )}

      {post.likes.length > 0 && (
        <div className="likes-hover-list" title={post.likes.map(l => l.username).join(', ')}>
          {getLikeText()}
        </div>
      )}

      <div className="post-card-actions">
        <button className={`action-btn ${isLikedByMe ? 'liked' : ''}`} onClick={handleLike} disabled={likeLoading}>
          <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"></path>
          </svg>
          <span>{post.likes.length} Likes</span>
        </button>

        <button className="action-btn" onClick={() => onCommentClick(post)}>
          <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48L4.5 21l3.525-1.176c1.1.284 2.27.426 3.475.426z"></path>
          </svg>
          <span>{post.comments.length} Comments</span>
        </button>
      </div>
    </div>
  );
}