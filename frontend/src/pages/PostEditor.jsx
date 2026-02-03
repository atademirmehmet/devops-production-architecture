import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { postsAPI } from '../services/api';
import toast from 'react-hot-toast';

const PostEditor = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditing = Boolean(id);

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [excerpt, setExcerpt] = useState('');
    const [coverImage, setCoverImage] = useState('');
    const [tags, setTags] = useState('');
    const [published, setPublished] = useState(false);
    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(isEditing);

    useEffect(() => {
        if (isEditing) {
            fetchPost();
        }
    }, [id]);

    const fetchPost = async () => {
        try {
            const response = await postsAPI.getById(id);
            const post = response.data.post;
            setTitle(post.title);
            setContent(post.content);
            setExcerpt(post.excerpt || '');
            setCoverImage(post.coverImage || '');
            setTags(post.tags ? post.tags.join(', ') : '');
            setPublished(post.published);
        } catch (error) {
            console.error('Failed to load post:', error);
            toast.error('Failed to load post');
            navigate('/dashboard');
        } finally {
            setFetchLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!title.trim() || !content.trim()) {
            toast.error('Title and content are required');
            return;
        }

        setLoading(true);
        try {
            const postData = {
                title: title.trim(),
                content: content.trim(),
                excerpt: excerpt.trim() || null,
                coverImage: coverImage.trim() || null,
                tags: tags
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean),
                published,
            };

            if (isEditing) {
                await postsAPI.update(id, postData);
                toast.success('Post updated successfully');
            } else {
                await postsAPI.create(postData);
                toast.success('Post created successfully');
            }
            navigate('/dashboard');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to save post');
        } finally {
            setLoading(false);
        }
    };

    if (fetchLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 pb-16 bg-dark-50 dark:bg-dark-950">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="section-title">
                        {isEditing ? 'Edit Post' : 'Create New Post'}
                    </h1>
                    <p className="text-dark-600 dark:text-dark-400 mt-1">
                        {isEditing
                            ? 'Update your blog post'
                            : 'Share your knowledge with the world'}
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Title */}
                    <div className="card p-6">
                        <label htmlFor="title" className="input-label">
                            Title *
                        </label>
                        <input
                            id="title"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Enter a compelling title..."
                            className="input-field text-lg font-medium"
                            required
                        />
                    </div>

                    {/* Cover Image */}
                    <div className="card p-6">
                        <label htmlFor="coverImage" className="input-label">
                            Cover Image URL
                        </label>
                        <input
                            id="coverImage"
                            type="url"
                            value={coverImage}
                            onChange={(e) => setCoverImage(e.target.value)}
                            placeholder="https://example.com/image.jpg"
                            className="input-field"
                        />
                        {coverImage && (
                            <div className="mt-4">
                                <img
                                    src={coverImage}
                                    alt="Cover preview"
                                    className="w-full h-48 object-cover rounded-lg"
                                    onError={(e) => (e.target.style.display = 'none')}
                                />
                            </div>
                        )}
                    </div>

                    {/* Content */}
                    <div className="card p-6">
                        <label htmlFor="content" className="input-label">
                            Content * (Markdown supported)
                        </label>
                        <textarea
                            id="content"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Write your content using Markdown..."
                            rows={15}
                            className="input-field font-mono text-sm resize-y"
                            required
                        />
                        <p className="text-xs text-dark-500 mt-2">
                            Supports Markdown: **bold**, *italic*, `code`, [links](url), etc.
                        </p>
                    </div>

                    {/* Excerpt */}
                    <div className="card p-6">
                        <label htmlFor="excerpt" className="input-label">
                            Excerpt (optional)
                        </label>
                        <textarea
                            id="excerpt"
                            value={excerpt}
                            onChange={(e) => setExcerpt(e.target.value)}
                            placeholder="A brief summary of your post (auto-generated if empty)..."
                            rows={3}
                            className="input-field resize-y"
                        />
                    </div>

                    {/* Tags */}
                    <div className="card p-6">
                        <label htmlFor="tags" className="input-label">
                            Tags
                        </label>
                        <input
                            id="tags"
                            type="text"
                            value={tags}
                            onChange={(e) => setTags(e.target.value)}
                            placeholder="React, JavaScript, Tutorial (comma separated)"
                            className="input-field"
                        />
                    </div>

                    {/* Publish Toggle */}
                    <div className="card p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="font-medium text-dark-900 dark:text-white">
                                    Publish Post
                                </h3>
                                <p className="text-sm text-dark-500 dark:text-dark-400">
                                    {published
                                        ? 'This post is visible to everyone'
                                        : 'Save as draft (only you can see it)'}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPublished(!published)}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${published ? 'bg-primary-600' : 'bg-dark-300 dark:bg-dark-600'
                                    }`}
                            >
                                <span
                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${published ? 'translate-x-6' : 'translate-x-1'
                                        }`}
                                />
                            </button>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end space-x-4">
                        <button
                            type="button"
                            onClick={() => navigate('/dashboard')}
                            className="btn-secondary"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary"
                        >
                            {loading ? (
                                <div className="flex items-center">
                                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                                    {isEditing ? 'Updating...' : 'Creating...'}
                                </div>
                            ) : isEditing ? (
                                'Update Post'
                            ) : (
                                'Create Post'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PostEditor;
