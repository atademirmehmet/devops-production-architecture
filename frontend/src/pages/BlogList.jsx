import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { postsAPI } from '../services/api';
import PostCard from '../components/PostCard';

const BlogList = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [posts, setPosts] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState(searchParams.get('search') || '');
    const [selectedTag, setSelectedTag] = useState(searchParams.get('tag') || '');

    const page = Number.parseInt(searchParams.get('page') || '1', 10);

    useEffect(() => {
        const fetchPosts = async () => {
            setLoading(true);
            try {
                const params = { page, limit: 9 };
                if (search) params.search = search;
                if (selectedTag) params.tag = selectedTag;

                const response = await postsAPI.getAll(params);
                setPosts(response.data.posts);
                setPagination(response.data.pagination);
            } catch (error) {
                console.error('Failed to fetch posts:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchPosts();
    }, [page, search, selectedTag]);

    const handleSearch = (e) => {
        e.preventDefault();
        const newParams = new URLSearchParams(searchParams);
        if (search) {
            newParams.set('search', search);
        } else {
            newParams.delete('search');
        }
        newParams.set('page', '1');
        setSearchParams(newParams);
    };

    const handleTagClick = (tag) => {
        const newParams = new URLSearchParams(searchParams);
        if (tag === selectedTag) {
            newParams.delete('tag');
            setSelectedTag('');
        } else {
            newParams.set('tag', tag);
            setSelectedTag(tag);
        }
        newParams.set('page', '1');
        setSearchParams(newParams);
    };

    const handlePageChange = (newPage) => {
        const newParams = new URLSearchParams(searchParams);
        newParams.set('page', newPage.toString());
        setSearchParams(newParams);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Popular tags (you could fetch these from the API)
    const popularTags = ['JavaScript', 'React', 'Node.js', 'DevOps', 'Python', 'Docker'];

    return (
        <div className="min-h-screen pt-24 pb-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="section-title mb-4">Blog</h1>
                    <p className="text-lg text-dark-600 dark:text-dark-400 max-w-2xl mx-auto">
                        Explore articles, tutorials, and insights from our developer community.
                    </p>
                </div>

                {/* Search & Filter */}
                <div className="mb-12">
                    {/* Search */}
                    <form onSubmit={handleSearch} className="max-w-xl mx-auto mb-8">
                        <div className="relative">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search articles..."
                                className="input-field pl-12 pr-4"
                            />
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5 absolute left-4 top-1/2 -translate-y-1/2 text-dark-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                />
                            </svg>
                            <button
                                type="submit"
                                className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary py-2 px-4 text-sm"
                            >
                                Search
                            </button>
                        </div>
                    </form>

                    {/* Tags */}
                    <div className="flex flex-wrap justify-center gap-2">
                        {popularTags.map((tag) => (
                            <button
                                key={tag}
                                onClick={() => handleTagClick(tag)}
                                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${selectedTag === tag
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-dark-100 dark:bg-dark-800 text-dark-600 dark:text-dark-300 hover:bg-primary-100 dark:hover:bg-primary-900/30'
                                    }`}
                            >
                                {tag}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Posts Grid */}
                {loading ? (
                    <div className="flex justify-center py-16">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
                    </div>
                ) : posts.length > 0 ? (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {posts.map((post) => (
                                <PostCard key={post.id} post={post} />
                            ))}
                        </div>

                        {/* Pagination */}
                        {pagination && pagination.totalPages > 1 && (
                            <div className="flex justify-center items-center space-x-2 mt-12">
                                <button
                                    onClick={() => handlePageChange(page - 1)}
                                    disabled={page === 1}
                                    className="btn-ghost disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-5 w-5"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M15 19l-7-7 7-7"
                                        />
                                    </svg>
                                </button>

                                {Array.from({ length: pagination.totalPages }, (_, i) => (
                                    <button
                                        key={i + 1}
                                        onClick={() => handlePageChange(i + 1)}
                                        className={`w-10 h-10 rounded-lg font-medium transition-colors ${page === i + 1
                                            ? 'bg-primary-600 text-white'
                                            : 'bg-dark-100 dark:bg-dark-800 text-dark-600 dark:text-dark-300 hover:bg-primary-100 dark:hover:bg-primary-900/30'
                                            }`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}

                                <button
                                    onClick={() => handlePageChange(page + 1)}
                                    disabled={page === pagination.totalPages}
                                    className="btn-ghost disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-5 w-5"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M9 5l7 7-7 7"
                                        />
                                    </svg>
                                </button>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="text-center py-16">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-16 w-16 mx-auto text-dark-300 dark:text-dark-600 mb-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1}
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                        </svg>
                        <h3 className="text-xl font-semibold text-dark-900 dark:text-white mb-2">
                            No posts found
                        </h3>
                        <p className="text-dark-600 dark:text-dark-400">
                            {search || selectedTag
                                ? 'Try adjusting your search or filters'
                                : 'Be the first to write something!'}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BlogList;
