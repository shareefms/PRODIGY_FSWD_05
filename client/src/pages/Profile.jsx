import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api, { avatarInitials, mediaUrl } from '../api/api';
import PostCard from '../components/PostCard';

export default function Profile() {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isOwnProfile = currentUser?.username === username;

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get(`/users/${username}`),
      api.get(`/users/${username}/posts`),
    ])
      .then(([profileRes, postsRes]) => {
        setProfile(profileRes.data);
        setPosts(postsRes.data);
      })
      .catch((err) => setError(err.response?.data?.message || 'Profile not found'))
      .finally(() => setLoading(false));
  }, [username]);

  if (loading) return <div className="loading-screen">Loading profile...</div>;
  if (error) return <div className="empty-state"><h3>{error}</h3></div>;

  const { user, postCount } = profile;

  return (
    <main className="main-content">
      <div className="card profile-header">
        {user.avatar ? (
          <img src={mediaUrl(user.avatar)} alt="" className="profile-avatar" />
        ) : (
          <div className="profile-avatar-placeholder">{avatarInitials(user)}</div>
        )}
        <h1 className="profile-name">{user.displayName || user.username}</h1>
        <p className="profile-username">@{user.username}</p>
        {user.bio && <p className="profile-bio">{user.bio}</p>}
        <div className="profile-meta">
          <span>{postCount} posts</span>
          {user.location && <span>📍 {user.location}</span>}
          {user.website && (
            <a href={user.website.startsWith('http') ? user.website : `https://${user.website}`} target="_blank" rel="noreferrer">
              🔗 {user.website}
            </a>
          )}
        </div>
        {isOwnProfile && (
          <Link to="/profile/edit" className="btn btn-primary btn-sm" style={{ marginTop: 16, display: 'inline-flex' }}>
            Edit profile
          </Link>
        )}
      </div>

      {posts.length === 0 ? (
        <div className="empty-state">
          <h3>No posts yet</h3>
          <p>{isOwnProfile ? 'Share your first post from the feed!' : 'This user has not posted anything.'}</p>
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
          />
        ))
      )}
    </main>
  );
}
