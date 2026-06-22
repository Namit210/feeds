import { useState, useEffect } from 'react';
import './App.css';
import Auth from './components/Auth';
import Navbar from './components/Navbar';
import CreatePost from './components/CreatePost';
import Post from './components/Post';
import Comments from './components/Comments';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeCommentPost, setActiveCommentPost] = useState(null);

  // Retrieve user details if token exists
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('user');
      }
    }
  }, []);

  // Fetch posts when authenticated
  useEffect(() => {
    if (token) {
      fetchPosts();
    }
  }, [token]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/posts`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.status === 401) {
        // Token expired or invalid
        handleLogout();
        return;
      }
      const data = await response.json();
      if (Array.isArray(data)) {
        setPosts(data);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSuccess = (savedUser, savedToken) => {
    setToken(savedToken);
    setUser(savedUser);
    localStorage.setItem('token', savedToken);
    localStorage.setItem('user', JSON.stringify(savedUser));
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
    setPosts([]);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const handlePostCreated = (newPost) => {
    setPosts((prevPosts) => [newPost, ...prevPosts]);
  };

  const handlePostUpdate = (updatedPost) => {
    // Instantly update the post in list
    setPosts((prevPosts) =>
      prevPosts.map((p) => (p._id === updatedPost._id ? updatedPost : p))
    );
    // If this post is currently active in the comments drawer, update it there too
    if (activeCommentPost && activeCommentPost._id === updatedPost._id) {
      setActiveCommentPost(updatedPost);
    }
  };

  // If not authenticated, render login/signup
  if (!token) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="app-container">
      <Navbar user={user} onLogout={handleLogout} />

      <div className="scrollable-content">
        <CreatePost user={user} token={token} onPostCreated={handlePostCreated} />

        {loading && posts.length === 0 ? (
          <div className="loading-indicator">
            <div className="spinner"></div>
            <span>Loading Feed...</span>
          </div>
        ) : posts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            <p>No posts yet.</p>
            <p style={{ fontSize: '13px', marginTop: '4px' }}>Be the first to share something!</p>
          </div>
        ) : (
          posts.map((post) => (
            <Post
              key={post._id}
              post={post}
              user={user}
              token={token}
              onPostUpdate={handlePostUpdate}
              onCommentClick={setActiveCommentPost}
            />
          ))
        )}
      </div>

      {activeCommentPost && (
        <Comments
          post={activeCommentPost}
          user={user}
          token={token}
          onClose={() => setActiveCommentPost(null)}
          onPostUpdate={handlePostUpdate}
        />
      )}
    </div>
  );
}