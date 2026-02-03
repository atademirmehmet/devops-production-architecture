const express = require('express');
const { Op } = require('sequelize');
const Post = require('../models/Post');
const User = require('../models/User');
const { authMiddleware, optionalAuth } = require('../middleware/auth');
const logger = require('../config/logger');

const router = express.Router();

// Get all posts (public)
router.get('/', optionalAuth, async (req, res) => {
    try {
        const { page = 1, limit = 10, tag, search, published = 'true' } = req.query;
        const offset = (page - 1) * limit;

        const where = {};

        // Only show published posts for non-authenticated users
        if (published === 'true' && !req.user) {
            where.published = true;
        } else if (req.user) {
            // Authenticated users can see their own unpublished posts
            where[Op.or] = [
                { published: true },
                { authorId: req.user.id }
            ];
        }

        if (tag) {
            where.tags = { [Op.contains]: [tag] };
        }

        if (search) {
            where[Op.or] = [
                { title: { [Op.iLike]: `%${search}%` } },
                { content: { [Op.iLike]: `%${search}%` } }
            ];
        }

        const { count, rows: posts } = await Post.findAndCountAll({
            where,
            include: [{
                model: User,
                as: 'author',
                attributes: ['id', 'username', 'avatar']
            }],
            order: [['createdAt', 'DESC']],
            limit: Number.parseInt(limit, 10),
            offset: Number.parseInt(offset, 10)
        });

        res.json({
            posts,
            pagination: {
                total: count,
                page: Number.parseInt(page, 10),
                limit: Number.parseInt(limit, 10),
                totalPages: Math.ceil(count / limit)
            }
        });
    } catch (error) {
        logger.error('Get posts error', { error: error.message });
        res.status(500).json({ error: 'Failed to fetch posts' });
    }
});

// Get single post by slug
router.get('/slug/:slug', optionalAuth, async (req, res) => {
    try {
        const post = await Post.findOne({
            where: { slug: req.params.slug },
            include: [{
                model: User,
                as: 'author',
                attributes: ['id', 'username', 'avatar', 'bio']
            }]
        });

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        // Check if post is published or user is author
        if (!post.published && (!req.user || req.user.id !== post.authorId)) {
            return res.status(404).json({ error: 'Post not found' });
        }

        // Increment views
        await post.increment('views');

        res.json({ post });
    } catch (error) {
        logger.error('Get post by slug error', { error: error.message });
        res.status(500).json({ error: 'Failed to fetch post' });
    }
});

// Get single post by ID
router.get('/:id', optionalAuth, async (req, res) => {
    try {
        const post = await Post.findByPk(req.params.id, {
            include: [{
                model: User,
                as: 'author',
                attributes: ['id', 'username', 'avatar', 'bio']
            }]
        });

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        // Check if post is published or user is author
        if (!post.published && (!req.user || req.user.id !== post.authorId)) {
            return res.status(404).json({ error: 'Post not found' });
        }

        res.json({ post });
    } catch (error) {
        logger.error('Get post error', { error: error.message });
        res.status(500).json({ error: 'Failed to fetch post' });
    }
});

// Create post (auth required)
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { title, content, excerpt, coverImage, tags, published } = req.body;

        if (!title || !content) {
            return res.status(400).json({ error: 'Title and content are required' });
        }

        const post = await Post.create({
            title,
            content,
            excerpt,
            coverImage,
            tags: tags || [],
            published: published || false,
            publishedAt: published ? new Date() : null,
            authorId: req.user.id
        });

        const postWithAuthor = await Post.findByPk(post.id, {
            include: [{
                model: User,
                as: 'author',
                attributes: ['id', 'username', 'avatar']
            }]
        });

        logger.info('Post created', { postId: post.id, authorId: req.user.id });

        res.status(201).json({
            message: 'Post created successfully',
            post: postWithAuthor
        });
    } catch (error) {
        logger.error('Create post error', { error: error.message });
        res.status(500).json({ error: 'Failed to create post' });
    }
});

// Update post (auth required, must be author)
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const post = await Post.findByPk(req.params.id);

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        if (post.authorId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to update this post' });
        }

        const { title, content, excerpt, coverImage, tags, published } = req.body;
        const updates = {};

        if (title) updates.title = title;
        if (content) updates.content = content;
        if (excerpt !== undefined) updates.excerpt = excerpt;
        if (coverImage !== undefined) updates.coverImage = coverImage;
        if (tags) updates.tags = tags;
        if (published !== undefined) {
            updates.published = published;
            if (published && !post.publishedAt) {
                updates.publishedAt = new Date();
            }
        }

        await post.update(updates);

        const updatedPost = await Post.findByPk(post.id, {
            include: [{
                model: User,
                as: 'author',
                attributes: ['id', 'username', 'avatar']
            }]
        });

        logger.info('Post updated', { postId: post.id, authorId: req.user.id });

        res.json({
            message: 'Post updated successfully',
            post: updatedPost
        });
    } catch (error) {
        logger.error('Update post error', { error: error.message });
        res.status(500).json({ error: 'Failed to update post' });
    }
});

// Delete post (auth required, must be author)
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const post = await Post.findByPk(req.params.id);

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        if (post.authorId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to delete this post' });
        }

        await post.destroy();

        logger.info('Post deleted', { postId: req.params.id, authorId: req.user.id });

        res.json({ message: 'Post deleted successfully' });
    } catch (error) {
        logger.error('Delete post error', { error: error.message });
        res.status(500).json({ error: 'Failed to delete post' });
    }
});

// Get user's posts
router.get('/user/:userId', optionalAuth, async (req, res) => {
    try {
        const where = { authorId: req.params.userId };

        // Only show published posts unless it's the user themselves
        if (!req.user || req.user.id !== req.params.userId) {
            where.published = true;
        }

        const posts = await Post.findAll({
            where,
            include: [{
                model: User,
                as: 'author',
                attributes: ['id', 'username', 'avatar']
            }],
            order: [['createdAt', 'DESC']]
        });

        res.json({ posts });
    } catch (error) {
        logger.error('Get user posts error', { error: error.message });
        res.status(500).json({ error: 'Failed to fetch user posts' });
    }
});

module.exports = router;
