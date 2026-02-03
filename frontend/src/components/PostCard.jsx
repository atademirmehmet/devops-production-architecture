import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import PropTypes from 'prop-types';

const PostCard = ({ post }) => {
    const formattedDate = post.createdAt
        ? format(new Date(post.createdAt), 'MMM dd, yyyy')
        : '';

    return (
        <article className="card overflow-hidden group animate-fade-in">
            {/* Cover Image */}
            {post.coverImage && (
                <div className="aspect-video overflow-hidden">
                    <img
                        src={post.coverImage}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                </div>
            )}

            {/* Content */}
            <div className="p-6">
                {/* Tags */}
                {post.tags && post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                        {post.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="tag text-xs">
                                {tag}
                            </span>
                        ))}
                    </div>
                )}

                {/* Title */}
                <Link to={`/blog/${post.slug}`}>
                    <h2 className="text-xl font-bold text-dark-900 dark:text-white mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-2">
                        {post.title}
                    </h2>
                </Link>

                {/* Excerpt */}
                <p className="text-dark-600 dark:text-dark-400 text-sm line-clamp-3 mb-4">
                    {post.excerpt || post.content?.substring(0, 150) + '...'}
                </p>

                {/* Meta */}
                <div className="flex items-center justify-between text-sm text-dark-500 dark:text-dark-400">
                    <div className="flex items-center space-x-3">
                        {/* Author */}
                        <div className="flex items-center space-x-2">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-r from-primary-500 to-primary-600 flex items-center justify-center text-white text-xs font-medium">
                                {post.author?.username?.charAt(0).toUpperCase() || 'A'}
                            </div>
                            <span>{post.author?.username || 'Anonymous'}</span>
                        </div>
                    </div>

                    {/* Date & Views */}
                    <div className="flex items-center space-x-4">
                        <span>{formattedDate}</span>
                        {post.views > 0 && (
                            <span className="flex items-center space-x-1">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                    />
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                    />
                                </svg>
                                <span>{post.views}</span>
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
};

PostCard.propTypes = {
    post: PropTypes.shape({
        createdAt: PropTypes.string,
        coverImage: PropTypes.string,
        title: PropTypes.string.isRequired,
        slug: PropTypes.string.isRequired,
        content: PropTypes.string,
        excerpt: PropTypes.string,
        tags: PropTypes.arrayOf(PropTypes.string),
        author: PropTypes.shape({
            username: PropTypes.string
        }),
        views: PropTypes.number
    }).isRequired
};

export default PostCard;

