import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api, { avatarInitials, mediaUrl } from '../api/api';

export default function EditProfile() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    displayName: user.displayName || '',
    bio: user.bio || '',
    location: user.location || '',
    website: user.website || '',
  });
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(user.avatar ? mediaUrl(user.avatar) : '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => formData.append(key, value));
      if (avatar) formData.append('avatar', avatar);

      const res = await api.put('/users/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      updateUser(res.data.user);
      navigate(`/profile/${res.data.user.username}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="main-content">
      <div className="card">
        <h2 style={{ marginBottom: 20 }}>Edit profile</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            {preview ? (
              <img src={preview} alt="" className="profile-avatar" />
            ) : (
              <div className="profile-avatar-placeholder" style={{ margin: '0 auto 12px' }}>
                {avatarInitials(user)}
              </div>
            )}
            <label className="file-input-label" style={{ marginTop: 8 }}>
              Change avatar
              <input type="file" accept="image/*" onChange={handleAvatarChange} />
            </label>
          </div>

          <div className="form-group">
            <label htmlFor="displayName">Display name</label>
            <input id="displayName" name="displayName" value={form.displayName} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label htmlFor="bio">Bio</label>
            <textarea id="bio" name="bio" value={form.bio} onChange={handleChange} maxLength={500} rows={4} />
          </div>
          <div className="form-group">
            <label htmlFor="location">Location</label>
            <input id="location" name="location" value={form.location} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label htmlFor="website">Website</label>
            <input id="website" name="website" value={form.website} onChange={handleChange} placeholder="yoursite.com" />
          </div>

          {error && <p className="form-error">{error}</p>}

          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save changes'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
